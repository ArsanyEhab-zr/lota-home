<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use RuntimeException;

class WebpImageService
{
    public function convertPublicPath(string $path): string
    {
        if ($path === '' || str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        if (strtolower(pathinfo($path, PATHINFO_EXTENSION)) === 'webp') {
            return $path;
        }

        $disk = Storage::disk('public');

        if (! $disk->exists($path)) {
            return $path;
        }

        $sourcePath = $disk->path($path);
        $image = $this->createImageResource($sourcePath);

        if (! $image) {
            return $path;
        }

        $directory = trim(str_replace('\\', '/', dirname($path)), '.');
        $filename = pathinfo($path, PATHINFO_FILENAME).'.webp';
        $webpPath = ($directory === '' || $directory === '/') ? $filename : $directory.'/'.$filename;

        if (! imagewebp($image, $disk->path($webpPath), 88)) {
            imagedestroy($image);

            throw new RuntimeException('Unable to convert the uploaded image to WebP.');
        }

        imagedestroy($image);
        $disk->delete($path);

        return $webpPath;
    }

    public function deletePublicPath(?string $path): void
    {
        if (! $path || str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return;
        }

        Storage::disk('public')->delete($path);
    }

    private function createImageResource(string $path): \GdImage|false
    {
        $type = function_exists('exif_imagetype')
            ? @exif_imagetype($path)
            : (@getimagesize($path)[2] ?? null);

        return match ($type) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($path),
            IMAGETYPE_PNG => @imagecreatefrompng($path),
            IMAGETYPE_WEBP => @imagecreatefromwebp($path),
            IMAGETYPE_AVIF => function_exists('imagecreatefromavif') ? @imagecreatefromavif($path) : false,
            default => false,
        };
    }
}
