<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admins = [
            [
                'email' => 'admin2@host.com',
                'name' => 'Lota Home Admin',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
            [
                'email' => 'admin@host.com',
                'name' => 'Lota Home Administrator',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
        ];

        foreach ($admins as $admin) {
            User::query()->updateOrCreate(
                ['email' => $admin['email']],
                $admin
            );
        }
    }
}

