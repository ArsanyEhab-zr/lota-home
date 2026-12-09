<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminUserCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'admin:create 
                            {email=admin2@host.com : The email of the admin user} 
                            {password=12345678 : The password for the admin user} 
                            {--name=Lota Home Admin : The name of the admin user}';

    /**
     * The console command aliases.
     *
     * @var array<int, string>
     */
    protected $aliases = ['admin:reset'];

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create or reset a guaranteed Filament admin user';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = (string) $this->argument('email');
        $password = (string) $this->argument('password');
        $name = (string) $this->option('name');

        $user = User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'email_verified_at' => now(),
                'is_admin' => true,
            ]
        );

        $this->info("Admin user created/updated successfully:");
        $this->line("  Name:     {$user->name}");
        $this->line("  Email:    {$user->email}");
        $this->line("  Password: {$password}");
        $this->line("  Is Admin: Yes");

        // If default email was used, also ensure admin@host.com exists as well for convenience
        if ($email === 'admin2@host.com') {
            User::query()->updateOrCreate(
                ['email' => 'admin@host.com'],
                [
                    'name' => 'Lota Home Administrator',
                    'password' => Hash::make($password),
                    'email_verified_at' => now(),
                    'is_admin' => true,
                ]
            );
            $this->info("Secondary backup admin (admin@host.com / {$password}) also generated/verified.");
        }

        return self::SUCCESS;
    }
}
