<?php

namespace Tests\Unit;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicStorageUrlTest extends TestCase
{
    public function test_public_disk_uses_a_same_origin_path_for_dashboard_previews(): void
    {
        $this->assertSame(
            '/storage/site/logo.webp',
            Storage::disk('public')->url('site/logo.webp'),
        );
    }
}
