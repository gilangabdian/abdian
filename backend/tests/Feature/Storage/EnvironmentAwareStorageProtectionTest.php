<?php

namespace Tests\Feature\Storage;

use App\Models\Artwork;
use App\Models\Blog;
use App\Models\Certificate;
use App\Models\Photo;
use App\Models\Project;
use App\Models\User;
use App\Services\RevalidationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EnvironmentAwareStorageProtectionTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create();
        Storage::fake('public');
        Http::fake([
            '*/api/revalidate' => Http::response(['revalidated' => true], 200),
        ]);

        // Simulate local dev `.env` that still contains production Cloudinary credentials!
        config([
            'filesystems.default' => 'cloudinary',
            'cloudinary.cloud_url' => 'cloudinary://fakekey:fakesecret@dxo65wdhr',
            'services.nextjs.base_url' => 'https://abdian.my.id',
            'services.nextjs.revalidate_secret' => 'test-secret',
        ]);
    }

    public function test_local_uploads_across_all_admin_modules_always_use_local_public_storage()
    {
        $artworkRes = $this->actingAs($this->admin, 'sanctum')
            ->post('/api/artworks', ['image' => UploadedFile::fake()->image('art.png')]);
        $artworkRes->assertStatus(201);
        $artworkPath = $artworkRes->json('data.image_url');
        $this->assertStringStartsWith('artworks/', $artworkPath);
        Storage::disk('public')->assertExists($artworkPath);

        $photoRes = $this->actingAs($this->admin, 'sanctum')
            ->post('/api/photos', ['image' => UploadedFile::fake()->image('pic.jpg')]);
        $photoRes->assertStatus(201);
        $photoPath = $photoRes->json('data.image_url');
        $this->assertStringStartsWith('photos/', $photoPath);
        Storage::disk('public')->assertExists($photoPath);

        $blogImgRes = $this->actingAs($this->admin, 'sanctum')
            ->post('/api/blogs/upload-image', ['image' => UploadedFile::fake()->image('inline.png')]);
        $blogImgRes->assertStatus(200);
        $this->assertStringContainsString('/storage/blogs_inline/', $blogImgRes->json('url'));
        $this->assertStringNotContainsString('res.cloudinary.com', $blogImgRes->json('url'));
    }

    public function test_deleting_cloned_production_cloudinary_records_in_local_never_throws_or_calls_cloudinary()
    {
        // Even with invalid/fake Cloudinary credentials, if deleteFile attempted to call Cloudinary
        // it would fail/log error or mutate remote storage; local env MUST skip remote Cloudinary completely.
        $artwork = Artwork::create([
            'image_url' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/f_auto,q_auto/v1788915223/artworks/prod_art.png',
        ]);
        $photo = Photo::create([
            'image_url' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/f_auto,q_auto/v1788915223/photos/prod_pic.jpg',
        ]);
        $project = Project::create([
            'title' => 'Prod Project',
            'slug' => 'prod-project',
            'description' => 'Desc',
            'thumbnail_path' => 'https://res.cloudinary.com/dxo65wdhr/video/upload/f_auto,q_auto/v1794295641/projects/prod_vid.mp4',
        ]);
        $certificate = Certificate::create([
            'title' => 'Prod Cert',
            'issuer' => 'Issuer',
            'description' => 'Desc',
            'image_path' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/f_auto,q_auto/v1782823225/certificates/prod_cert.png',
        ]);

        $this->actingAs($this->admin, 'sanctum')->deleteJson("/api/artworks/{$artwork->id}")->assertOk();
        $this->actingAs($this->admin, 'sanctum')->deleteJson("/api/photos/{$photo->id}")->assertOk();
        $this->actingAs($this->admin, 'sanctum')->deleteJson("/api/projects/{$project->id}")->assertOk();
        $this->actingAs($this->admin, 'sanctum')->deleteJson("/api/certificates/{$certificate->id}")->assertOk();

        $this->assertDatabaseMissing('artworks', ['id' => $artwork->id]);
        $this->assertDatabaseMissing('photos', ['id' => $photo->id]);
        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
        $this->assertDatabaseMissing('certificates', ['id' => $certificate->id]);
    }

    public function test_bulk_deleting_artworks_and_photos_with_cloudinary_urls_in_local_is_safe()
    {
        $a1 = Artwork::create(['image_url' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/v1/artworks/a1.png']);
        $a2 = Artwork::create(['image_url' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/v1/artworks/a2.png']);
        $p1 = Photo::create(['image_url' => 'https://res.cloudinary.com/dxo65wdhr/image/upload/v1/photos/p1.jpg']);

        $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/artworks/bulk-delete', ['ids' => [$a1->id, $a2->id]])
            ->assertOk();

        $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/photos/bulk-delete', ['ids' => [$p1->id]])
            ->assertOk();

        $this->assertDatabaseCount('artworks', 0);
        $this->assertDatabaseCount('photos', 0);
    }

    public function test_blog_crud_returns_revalidated_status_and_revalidation_retries_transient_500()
    {
        $blog = Blog::create([
            'title' => 'Initial Title',
            'slug' => 'initial-title',
            'content' => '<p>Hello</p>',
            'is_published' => true,
            'type' => 'blog',
        ]);

        $res = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/blogs/{$blog->id}", [
                'title' => 'Updated Title',
                'content' => '<p>Updated</p>',
                'is_published' => true,
                'type' => 'blog',
            ]);

        $res->assertOk()->assertJson(['revalidated' => true]);

        // Verify RevalidationService retries once on transient Vercel 500 cold-start and succeeds
        Http::fake([
            'https://abdian.my.id/api/revalidate' => Http::sequence()
                ->push(['message' => 'Cold start error'], 500)
                ->push(['revalidated' => true], 200),
        ]);

        $this->assertTrue(RevalidationService::tag('blogs'));
    }
}
