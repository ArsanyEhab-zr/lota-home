<?php

namespace App\Console\Commands;

use App\Services\WebpImageService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class ImportStarterImages extends Command
{
    protected $signature = 'lota:import-starter-images {--force : Download images again even if WebP files already exist}';

    protected $description = 'Imports the starter catalog images into local public storage as WebP files.';

    public function handle(WebpImageService $webpImageService): int
    {
        $sources = [
            'monolith' => 'https://images.unsplash.com/photo-1556910103-1c02745a872f?q=85&w=1600&fit=crop&fm=jpg',
            'evening' => 'https://images.unsplash.com/photo-1495474472202-51147a46979a?q=85&w=1600&fit=crop&fm=jpg',
            'everyday' => 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=85&w=1600&fit=crop&fm=jpg',
            'noir' => 'https://images.unsplash.com/photo-1584990347449-397a692ff8c0?q=85&w=1600&fit=crop&fm=jpg',
            'petite' => 'https://images.unsplash.com/photo-1615865417491-9941019fbc00?q=85&w=1600&fit=crop&fm=jpg',
            'voyage' => 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=85&w=1600&fit=crop&fm=jpg',
        ];
        $targets = [
            'seed/site/hero/lota-hero.webp' => 'voyage',
            'seed/site/about/home-primary.webp' => 'everyday',
            'seed/site/about/home-secondary.webp' => 'petite',
            'seed/site/about/about-page.webp' => 'noir',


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
