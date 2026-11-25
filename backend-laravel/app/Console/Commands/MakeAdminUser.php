<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;

class MakeAdminUser extends Command
{
    protected $signature = 'app:make-admin';

    protected $description = 'Create an administrator account or promote an existing user';

    public function handle(): int
    {
        $adminColumns = [];
        if (Schema::hasColumn('users', 'role')) {
            $adminColumns['role'] = 'admin';
        }
        if (Schema::hasColumn('users', 'is_admin')) {
            $adminColumns['is_admin'] = true;
        }
        if ($adminColumns === []) {
            $this->error('No administrator field exists yet. Run the pending user migrations first.');

            return self::FAILURE;
        }

        $name = trim((string) $this->ask('Administrator name'));
        $email = trim((string) $this->ask('Administrator email'));

        if ($name === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Enter a name and a valid email address.');

            return self::FAILURE;
        }

        $user = User::where('email', $email)->first();
        if ($user) {
            $user->forceFill($adminColumns)->save();
            $this->info('Existing account promoted to administrator. Its password is unchanged.');

            return self::SUCCESS;
        }

        $password = (string) $this->secret('Administrator password (at least 8 characters)');
        if (strlen($password) < 8 || $password !== $this->secret('Confirm password')) {
            $this->error('The passwords must match and contain at least 8 characters.');

            return self::FAILURE;
        }

        $user = new User;
        $user->forceFill([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            ...$adminColumns,
        ])->save();

        $this->info('Administrator account created.');

        return self::SUCCESS;
    }
}
