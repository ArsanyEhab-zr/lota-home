<?php

namespace App\Concerns;

use App\Services\WebpImageService;
use Illuminate\Database\Eloquent\Model;

trait ConvertsUploadsToWebp
{
    public static function bootConvertsUploadsToWebp(): void
    {
        static::saving(function (Model $model): void {
            $imageService = app(WebpImageService::class);

            foreach ($model->webpFields() as $field) {
                $newPath = $model->getAttribute($field);

                if (! $model->isDirty($field) || ! is_string($newPath) || $newPath === '') {
                    continue;
                }

                $convertedPath = $imageService->convertPublicPath($newPath);
                $oldPath = $model->getOriginal($field);

                $model->setAttribute($field, $convertedPath);

                if (is_string($oldPath) && $oldPath !== '' && $oldPath !== $convertedPath) {
                    $imageService->deletePublicPath($oldPath);
                }
            }

            foreach ($model->webpArrayFields() as $field) {
                if (! $model->isDirty($field)) {
                    continue;
                }

                $oldPaths = (array) ($model->getOriginal($field) ?? []);
                $newPaths = array_values(array_filter(
                    (array) ($model->getAttribute($field) ?? []),
                    fn ($path): bool => is_string($path) && $path !== ''
                ));
                $convertedPaths = array_map($imageService->convertPublicPath(...), $newPaths);
                $model->setAttribute($field, $convertedPaths);

                foreach (array_diff($oldPaths, $convertedPaths) as $oldPath) {
                    $imageService->deletePublicPath($oldPath);
                }
            }
        });

        static::deleted(function (Model $model): void {
            $imageService = app(WebpImageService::class);

            foreach ($model->webpFields() as $field) {
                $imageService->deletePublicPath($model->getAttribute($field));
            }
            foreach ($model->webpArrayFields() as $field) {
                foreach ((array) ($model->getAttribute($field) ?? []) as $path) {
                    $imageService->deletePublicPath($path);
                }
            }
        });
    }

    /** @return array<int, string> */
    protected function webpFields(): array
    {
        return [];
    }

    /** @return array<int, string> */
    protected function webpArrayFields(): array
    {
        return [];
    }
}
