<?php

namespace Tests\Unit;

use App\Traits\ImageUploadTrait;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImageUploadTraitTest extends TestCase
{
    private $traitObject;

    protected function setUp(): void
    {
        parent::setUp();

        $this->traitObject = new class {
            use ImageUploadTrait;

            public array $cloudinaryUploads = [];
            public array $cloudinaryDestroys = [];

            public function testResolveStorageDisk(?string $overrideDisk = null): string
            {
                return $this->resolveStorageDisk($overrideDisk);
            }

            public function testHandleFileUpload(
                UploadedFile $file,
                string $folder,
                ?string $oldPath = null,
                string $resourceType = 'image'
            ): string {
                return $this->handleFileUpload($file, $folder, $oldPath, $resourceType);
            }

            public function testParseCloudinaryUrl(string $url): ?array
            {
                return $this->parseCloudinaryUrl($url);
            }

            public function testDeleteFile(?string $path, ?string $disk = null): void
            {
                $this->deleteFile($path, $disk);
            }

            protected function uploadToCloudinary(UploadedFile $file, string $folder, string $resourceType, string $cloudUrl): string
            {
                $this->cloudinaryUploads[] = [
                    'name' => $file->getClientOriginalName(),
                    'folder' => $folder,
                    'resource_type' => $resourceType,
                    'cloud_url' => $cloudUrl,
                ];

                $ext = strtolower($file->getClientOriginalExtension());
                return "https://res.cloudinary.com/demo/{$resourceType}/upload/v1234/{$folder}/mocked.{$ext}";
            }

            protected function destroyFromCloudinary(string $publicId, string $resourceType, string $cloudUrl): void
            {
                $this->cloudinaryDestroys[] = [
                    'public_id' => $publicId,
                    'resource_type' => $resourceType,
                    'cloud_url' => $cloudUrl,
                ];
            }
        };
    }

    private function setAppEnvironment(string $env): void
    {
        $this->app->detectEnvironment(fn () => $env);
    }

    public function test_it_resolves_public_disk_in_local_even_when_cloudinary_env_is_set()
    {
        $this->setAppEnvironment('local');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $this->assertEquals('public', $this->traitObject->testResolveStorageDisk());
    }

    public function test_it_resolves_public_disk_in_testing_even_when_cloudinary_env_is_set()
    {
        $this->setAppEnvironment('testing');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $this->assertEquals('public', $this->traitObject->testResolveStorageDisk());
    }

    public function test_it_resolves_cloudinary_disk_in_production_when_configured()
    {
        $this->setAppEnvironment('production');
        config([
            'filesystems.default' => 'public',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $this->assertEquals('cloudinary', $this->traitObject->testResolveStorageDisk());
    }

    public function test_it_falls_back_to_public_disk_in_production_when_cloudinary_is_not_configured()
    {
        $this->setAppEnvironment('production');
        config([
            'filesystems.default' => 'public',
            'cloudinary.cloud_url' => null,
        ]);

        $this->assertEquals('public', $this->traitObject->testResolveStorageDisk());
    }

    public function test_local_upload_stores_locally_and_never_touches_cloudinary_even_replacing_prod_url()
    {
        Storage::fake('public');
        $this->setAppEnvironment('local');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $file = UploadedFile::fake()->image('artwork.jpg');
        $prodOldUrl = 'https://res.cloudinary.com/dxo65wdhr/image/upload/f_auto,q_auto/v1788915223/artworks/old123.jpg';

        $storedPath = $this->traitObject->testHandleFileUpload($file, 'artworks', $prodOldUrl);

        $this->assertStringStartsWith('artworks/', $storedPath);
        $this->assertTrue(Storage::disk('public')->exists($storedPath));
        $this->assertCount(0, $this->traitObject->cloudinaryUploads);
        $this->assertCount(0, $this->traitObject->cloudinaryDestroys);
    }

    public function test_local_delete_never_destroys_production_cloudinary_asset()
    {
        $this->setAppEnvironment('local');
        config([
            'filesystems.default' => 'public',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@dxo65wdhr',
        ]);

        $prodUrl = 'https://res.cloudinary.com/dxo65wdhr/image/upload/f_auto,q_auto/v1788915223/artworks/mrqvgsepmrrhvijv9nio.png';
        $this->traitObject->testDeleteFile($prodUrl);

        $this->assertCount(0, $this->traitObject->cloudinaryDestroys);
    }

    public function test_production_upload_uses_cloudinary_appends_optimization_and_destroys_old_asset()
    {
        $this->setAppEnvironment('production');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $file = UploadedFile::fake()->image('sample.jpg');
        $oldProdUrl = 'https://res.cloudinary.com/prodcloud/image/upload/f_auto,q_auto/v1700000000/artworks/old_item.png';

        $resultUrl = $this->traitObject->testHandleFileUpload($file, 'artworks', $oldProdUrl);

        $this->assertEquals('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/v1234/artworks/mocked.jpg', $resultUrl);
        $this->assertCount(1, $this->traitObject->cloudinaryUploads);
        $this->assertCount(1, $this->traitObject->cloudinaryDestroys);
        $this->assertEquals('artworks/old_item', $this->traitObject->cloudinaryDestroys[0]['public_id']);
        $this->assertEquals('image', $this->traitObject->cloudinaryDestroys[0]['resource_type']);
    }

    public function test_production_upload_does_not_append_optimization_for_pdfs_and_svgs()
    {
        $this->setAppEnvironment('production');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $pdf = UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf');
        $svg = UploadedFile::fake()->create('icon.svg', 10, 'image/svg+xml');

        $pdfUrl = $this->traitObject->testHandleFileUpload($pdf, 'cv', null, 'auto');
        $svgUrl = $this->traitObject->testHandleFileUpload($svg, 'skills');

        $this->assertStringNotContainsString('f_auto,q_auto', $pdfUrl);
        $this->assertStringNotContainsString('f_auto,q_auto', $svgUrl);
    }

    public function test_production_delete_destroys_cloudinary_asset_and_skips_external_non_cloudinary_urls()
    {
        $this->setAppEnvironment('production');
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://key:secret@prodcloud',
        ]);

        $videoUrl = 'https://res.cloudinary.com/prodcloud/video/upload/f_auto,q_auto/v1722000000/projects/demo_video.mp4';
        $this->traitObject->testDeleteFile($videoUrl);
        $this->traitObject->testDeleteFile('https://example.com/external.jpg');
        $this->traitObject->testDeleteFile(null);

        $this->assertCount(1, $this->traitObject->cloudinaryDestroys);
        $this->assertEquals('projects/demo_video', $this->traitObject->cloudinaryDestroys[0]['public_id']);
        $this->assertEquals('video', $this->traitObject->cloudinaryDestroys[0]['resource_type']);
    }

    public function test_it_parses_cloudinary_image_url_with_transformations_and_folder()
    {
        $url = 'https://res.cloudinary.com/mycloud/image/upload/f_auto,q_auto/v1722000000/projects/sample_uuid.jpg';
        $parsed = $this->traitObject->testParseCloudinaryUrl($url);

        $this->assertNotNull($parsed);
        $this->assertEquals('projects/sample_uuid', $parsed['public_id']);
        $this->assertEquals('image', $parsed['resource_type']);
    }

    public function test_it_parses_cloudinary_video_url()
    {
        $url = 'https://res.cloudinary.com/mycloud/video/upload/f_auto,q_auto/v1722000000/projects/demo_video.mp4';
        $parsed = $this->traitObject->testParseCloudinaryUrl($url);

        $this->assertNotNull($parsed);
        $this->assertEquals('projects/demo_video', $parsed['public_id']);
        $this->assertEquals('video', $parsed['resource_type']);
    }

    public function test_it_returns_null_for_non_cloudinary_url()
    {
        $url = 'https://example.com/images/photo.jpg';
        $parsed = $this->traitObject->testParseCloudinaryUrl($url);

        $this->assertNull($parsed);
    }

    public function test_it_deletes_local_file_from_public_disk()
    {
        Storage::fake('public');
        Storage::disk('public')->put('projects/test.jpg', 'fake content');

        $this->assertTrue(Storage::disk('public')->exists('projects/test.jpg'));

        $this->traitObject->testDeleteFile('projects/test.jpg');

        $this->assertFalse(Storage::disk('public')->exists('projects/test.jpg'));
    }
}
