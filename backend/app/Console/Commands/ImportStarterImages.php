<?php

namespace App\Console\Commands;

use App\Services\WebpImageService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class ImportStarterImages extends Command
{
    protected $signature = 'gazelle:import-starter-images {--force : Download images again even if WebP files already exist}';

    protected $description = 'Imports the starter catalog images into local public storage as WebP files.';

    public function handle(WebpImageService $webpImageService): int
    {
        $sources = [
            'monolith' => 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=85&w=1600&fit=crop&fm=jpg',
            'evening' => 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=85&w=1600&fit=crop&fm=jpg',
            'everyday' => 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=85&w=1600&fit=crop&fm=jpg',
            'noir' => 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=85&w=1600&fit=crop&fm=jpg',
            'petite' => 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?q=85&w=1600&fit=crop&fm=jpg',
            'voyage' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=85&w=1600&fit=crop&fm=jpg',
        ];
        $targets = [
            'seed/site/hero/gazelle-hero.webp' => 'voyage',
            'seed/site/about/home-primary.webp' => 'everyday',
            'seed/site/about/home-secondary.webp' => 'petite',
            'seed/site/about/about-page.webp' => 'noir',

            'seed/collections/the-signature-collection.webp' => 'monolith',
            'seed/collections/evening-and-gala.webp' => 'evening',
            'seed/collections/everyday-elegance.webp' => 'everyday',
            'seed/collections/monochrome-noir.webp' => 'noir',
            'seed/collections/the-petite-series.webp' => 'petite',
            'seed/collections/weekend-and-travel.webp' => 'voyage',

            'seed/products/monolith-01.webp' => 'monolith',
            'seed/products/monolith-02.webp' => 'monolith',
            'seed/products/monolith-03.webp' => 'monolith',
            'seed/products/aurelia-01.webp' => 'evening',
            'seed/products/aurelia-02.webp' => 'evening',
            'seed/products/aurelia-03.webp' => 'evening',
            'seed/products/seraphina-01.webp' => 'petite',
            'seed/products/seraphina-02.webp' => 'petite',
            'seed/products/seraphina-03.webp' => 'petite',
            'seed/products/noir-satchel-01.webp' => 'noir',
            'seed/products/noir-satchel-02.webp' => 'noir',
            'seed/products/noir-satchel-03.webp' => 'noir',
            'seed/products/luna-01.webp' => 'everyday',
            'seed/products/luna-02.webp' => 'everyday',
            'seed/products/luna-03.webp' => 'everyday',
            'seed/products/verona-01.webp' => 'evening',
            'seed/products/verona-02.webp' => 'evening',
            'seed/products/verona-03.webp' => 'evening',
            'seed/products/celeste-01.webp' => 'petite',
            'seed/products/celeste-02.webp' => 'petite',
            'seed/products/voyage-01.webp' => 'voyage',
            'seed/products/voyage-02.webp' => 'voyage',
        ];
        $disk = Storage::disk('public');

        foreach ($sources as $name => $url) {
            $webpPath = "seed/source-{$name}.webp";

            if (! $disk->exists($webpPath) || $this->option('force')) {
                $response = Http::timeout(30)->retry(2, 500)->get($url);
                if (! $response->successful()) {
                    $this->error("Could not download {$name}.");

                    return self::FAILURE;
                }

                $sourcePath = "seed/source-{$name}.jpg";
                $disk->put($sourcePath, $response->body());
                $converted = $webpImageService->convertPublicPath($sourcePath);
                $this->info("Imported {$converted}");
            }
        }

        foreach ($targets as $target => $source) {
            if ($disk->exists($target) && ! $this->option('force')) {
                $this->line("Keeping {$target}");

                continue;
            }

            $disk->copy("seed/source-{$source}.webp", $target);
            $this->info("Prepared {$target}");
        }

        $logoSource = base_path('../frontend/public/images/logo.webp');
        if (is_file($logoSource) && (! $disk->exists('seed/site/logo.webp') || $this->option('force'))) {
            $disk->put('seed/site/logo.webp', file_get_contents($logoSource));
            $this->info('Imported seed/site/logo.webp');
        }

        return self::SUCCESS;
    }
}
