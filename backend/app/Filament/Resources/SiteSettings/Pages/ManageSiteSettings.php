<?php

namespace App\Filament\Resources\SiteSettings\Pages;

use App\Filament\Resources\Pages\ManageRecords;
use App\Filament\Resources\SiteSettings\SiteSettingResource;
use Filament\Actions\CreateAction;

class ManageSiteSettings extends ManageRecords
{
    protected static string $resource = SiteSettingResource::class;

    protected function getHeaderActions(): array
    {
        return SiteSettingResource::canCreate() ? [CreateAction::make()] : [];
    }
}
