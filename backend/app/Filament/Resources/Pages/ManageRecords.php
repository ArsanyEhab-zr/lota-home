<?php

namespace App\Filament\Resources\Pages;

use Closure;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use Filament\Resources\Pages\ManageRecords as BaseManageRecords;
use Filament\Schemas\Schema;

/**
 * Keeps resource action forms from inheriting Filament's two-column root grid.
 *
 * Individual form sections can still opt into their own column layouts. This
 * only ensures a single top-level component (such as a tab set) spans the
 * complete modal instead of occupying one half of it.
 */
abstract class ManageRecords extends BaseManageRecords
{
    public function getDefaultActionSchemaResolver(Action $action): ?Closure
    {
        return match (true) {
            $action instanceof CreateAction, $action instanceof EditAction => fn (Schema $schema): Schema => $this->form(
                $schema->hasCustomColumns() ? $schema : $schema->columns(1),
            ),
            $action instanceof ViewAction => fn (Schema $schema): Schema => $this->infolist($this->form(
                $schema->hasCustomColumns() ? $schema : $schema->columns(1),
            )),
            default => parent::getDefaultActionSchemaResolver($action),
        };
    }
}
