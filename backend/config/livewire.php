<?php

return [
    'payload' => [
        'max_size' => 1024 * 1024,
        // Filament's rich text editors can update nested document nodes inside
        // mounted create/edit actions beyond Livewire's default of 10 segments.
        'max_nesting_depth' => 25,
        'max_calls' => 50,
        'max_components' => 200,
    ],
];
