<?php

namespace App\Traits;

use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Cloudinary\Cloudinary;
use Illuminate\Support\Str;

trait ImageUploadTrait
{
    /**
     * Intelligently resolve the active media storage disk by environment:
     * - `local` and `testing` environments ALWAYS use Laravel's local `public` storage,
     *   preventing local dev or cloned production DB rows from ever mutating production Cloudinary.
     * - `production` (and other non-local environments) automatically use Cloudinary
     *   whenever `FILESYSTEM_DISK=cloudinary` or `CLOUDINARY_URL` is configured.
     */
    protected function resolveStorageDisk(?string $overrideDisk = null): string
    {
        if ($overrideDisk !== null) {
            return $overrideDisk;
        }

        if (app()->environment(['local', 'testing'])) {
            return 'public';
        }

        $configuredDisk = config('filesystems.default', 'public');
        $hasCloudinaryUrl = !empty(config('cloudinary.cloud_url'));

        if ($configuredDisk === 'cloudinary' || $hasCloudinaryUrl) {
            return 'cloudinary';
        }

        return 'public';
    }

    /**
     * Upload an image to the appropriate disk (Local Laravel `public` in local/testing, Cloudinary in production)
     *
     * @param UploadedFile $file The image file to upload
     * @param string $folder The folder name (e.g., 'projects', 'artworks')
     * @param string|null $oldPath Optional old file path/URL to delete
     * @param string $resourceType Type of resource ('image', 'video', etc)
     * @return string The URL or path to the uploaded image
     */
    protected function handleFileUpload(UploadedFile $file, string $folder, ?string $oldPath = null, string $resourceType = 'image'): string
    {
        $disk = $this->resolveStorageDisk();

        // Delete old file if it exists (strictly respecting environment-aware disk!)
        if ($oldPath) {
            $this->deleteFile($oldPath, $disk);
        }

        if ($disk === 'cloudinary') {
            $cloudUrl = config('cloudinary.cloud_url');
            if ($cloudUrl) {
                $secureUrl = $this->uploadToCloudinary($file, $folder, $resourceType, $cloudUrl);

                // Inject f_auto,q_auto into the Cloudinary URL to serve WebP/AVIF (for images)
                // and WebM/MP4 (for videos) automatically for optimal compression.
                // EXCEPT for PDFs and SVGs because it would convert them into a raster image.
                $ext = strtolower($file->getClientOriginalExtension());
                if ($ext !== 'pdf' && $ext !== 'svg') {
                    return str_replace('/upload/', '/upload/f_auto,q_auto/', $secureUrl);
                }

                return $secureUrl;
            }
        }

        // Local Laravel storage (default for local/testing, or fallback if Cloudinary URL missing)
        return $file->store($folder, 'public');
    }

    /**
     * Perform the actual Cloudinary upload (isolated for clean unit testing).
     */
    protected function uploadToCloudinary(UploadedFile $file, string $folder, string $resourceType, string $cloudUrl): string
    {
        $cloudinary = new Cloudinary($cloudUrl);

        $result = $cloudinary->uploadApi()->upload($file->getRealPath(), [
            'folder' => $folder,
            'resource_type' => $resourceType,
            'access_mode' => 'public',
            'overwrite' => true,
        ]);

        return (string) $result['secure_url'];
    }

    /**
     * Perform the actual Cloudinary asset deletion (isolated for clean unit testing).
     */
    protected function destroyFromCloudinary(string $publicId, string $resourceType, string $cloudUrl): void
    {
        $cloudinary = new Cloudinary($cloudUrl);
        $cloudinary->uploadApi()->destroy($publicId, [
            'resource_type' => $resourceType,
            'invalidate' => true,
        ]);
    }

    /**
     * Parse a Cloudinary URL to extract public_id and resource_type
     *
     * @param string $url
     * @return array{public_id: string, resource_type: string}|null
     */
    protected function parseCloudinaryUrl(string $url): ?array
    {
        if (!str_contains($url, 'res.cloudinary.com')) {
            return null;
        }

        // Determine resource_type (video or image)
        $resourceType = 'image';
        if (str_contains($url, '/video/upload/')) {
            $resourceType = 'video';
        } elseif (str_contains($url, '/raw/upload/')) {
            $resourceType = 'raw';
        }

        $parts = explode('/upload/', $url);
        if (count($parts) < 2) {
            return null;
        }

        $afterUpload = $parts[1];
        // Remove query parameters if any
        $afterUpload = explode('?', $afterUpload)[0];

        // Check if there is a version tag /v\d+/
        if (preg_match('/(?:^|\/)v\d+\/(.+)$/', $afterUpload, $matches)) {
            $pathWithoutVersion = $matches[1];
        } else {
            // Strip any transformation segment (e.g. f_auto,q_auto or w_500,h_500)
            $segments = explode('/', $afterUpload);
            $cleanSegments = [];
            $foundContent = false;
            foreach ($segments as $segment) {
                if (!$foundContent && (str_contains($segment, ',') || preg_match('/^[a-z]{1,2}_/', $segment))) {
                    continue;
                }
                $foundContent = true;
                $cleanSegments[] = $segment;
            }
            $pathWithoutVersion = implode('/', $cleanSegments);
        }

        // Strip file extension (.jpg, .png, .mp4, .webp, etc.)
        $publicId = preg_replace('/\.[^.\/]+$/', '', $pathWithoutVersion);

        if (empty($publicId)) {
            return null;
        }

        return [
            'public_id' => $publicId,
            'resource_type' => $resourceType,
        ];
    }

    /**
     * Delete an image from disk or Cloudinary intelligently based on URL & environment
     *
     * @param string|null $path The URL or path to delete
     * @param string|null $disk Force a specific disk, or null to auto-detect
     * @return void
     */
    protected function deleteFile(?string $path, ?string $disk = null): void
    {
        if (!$path) {
            return;
        }

        $effectiveDisk = $this->resolveStorageDisk($disk);

        // 1. Remote Cloudinary URL: ONLY destroy when active environment-aware disk is Cloudinary!
        //    In local/testing environments, NEVER touch remote Cloudinary assets.
        if (str_contains($path, 'res.cloudinary.com')) {
            if ($effectiveDisk !== 'cloudinary') {
                return;
            }

            $parsed = $this->parseCloudinaryUrl($path);
            if ($parsed && !empty($parsed['public_id'])) {
                try {
                    $cloudUrl = config('cloudinary.cloud_url');
                    if ($cloudUrl) {
                        $this->destroyFromCloudinary($parsed['public_id'], $parsed['resource_type'], $cloudUrl);
                    }
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Failed to delete Cloudinary file: {$path}. Reason: " . $e->getMessage());
                }
            }
            return;
        }

        // 2. Local Storage Deletion (relative paths stored on Laravel's `public` disk)
        if (!str_starts_with($path, 'http')) {
            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
        }
    }
}
