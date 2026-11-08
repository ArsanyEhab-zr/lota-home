<?php

namespace Tests\Unit;

use App\Services\WebpImageService;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WebpImageServiceTest extends TestCase
{
    public function test_it_converts_a_public_upload_to_webp_and_removes_the_source_file(): void
    {
        Storage::fake('public');
        $disk = Storage::disk('public');
        $sourcePath = 'tests/source-image.png';
        $absoluteSourcePath = $disk->path($sourcePath);
        $sourceDirectory = dirname($absoluteSourcePath);

        if (! is_dir($sourceDirectory)) {
            mkdir($sourceDirectory, 0755, true);
        }

        $image = imagecreatetruecolor(12, 12);
        imagefill($image, 0, 0, imagecolorallocate($image, 128, 70, 36));
        imagepng($image, $absoluteSourcePath);
        imagedestroy($image);

        $convertedPath = app(WebpImageService::class)->convertPublicPath($sourcePath);

        $this->assertSame('tests/source-image.webp', $convertedPath);
        $disk->assertMissing($sourcePath);
        $disk->assertExists($convertedPath);
        $this->assertNotFalse(imagecreatefromwebp($disk->path($convertedPath)));
    }
}
