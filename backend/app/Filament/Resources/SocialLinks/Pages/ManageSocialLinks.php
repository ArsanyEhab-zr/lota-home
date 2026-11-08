<?php

namespace App\Filament\Resources\SocialLinks\Pages;

use App\Filament\Resources\Pages\ManageRecords;
use App\Filament\Resources\SocialLinks\SocialLinkResource;
use Filament\Actions\CreateAction;

class ManageSocialLinks extends ManageRecords
{
    protected static string $resource = SocialLinkResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
