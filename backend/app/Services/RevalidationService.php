<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RevalidationService
{
    /**
     * Trigger Next.js on-demand revalidation for a specific cache tag.
     * Fire-and-forget: returns immediately, doesn't block the response.
     */
    public static function tag(string $tag): bool
    {
        $baseUrl = config('services.nextjs.base_url');
        $secret  = config('services.nextjs.revalidate_secret');

        if (!$baseUrl || !$secret) {
            Log::warning('Next.js revalidation config is not set.', [
                'base_url_set' => !is_null($baseUrl),
                'secret_set' => !is_null($secret),
            ]);
            return false;
        }

        $baseUrl = rtrim($baseUrl, '/');

        try {
            $response = Http::timeout(10)
                ->retry(
                    2,
                    300,
                    fn (\Exception $e) => $e instanceof ConnectionException
                        || ($e instanceof RequestException && $e->response->serverError()),
                    false
                )
                ->post("{$baseUrl}/api/revalidate", [
                    'tag' => $tag,
                    'secret' => $secret,
                ]);

            if ($response->successful()) {
                Log::info("Next.js revalidation triggered successfully for tag: {$tag}.");
                return true;
            }

            Log::warning("Next.js revalidation failed for tag: {$tag}.", [
                'url' => "{$baseUrl}/api/revalidate",
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            return false;
        } catch (\Exception $e) {
            Log::error("Error triggering Next.js revalidation for tag: {$tag}: " . $e->getMessage());
            return false;
        }
    }
}
