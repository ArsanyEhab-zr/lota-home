<?php

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Resources\Pages\ManageRecords;
use App\Filament\Resources\Products\ProductResource;
use Filament\Actions\CreateAction;

class ManageProducts extends ManageRecords
{
    protected static string $resource = ProductResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
