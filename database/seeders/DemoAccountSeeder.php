<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class DemoAccountSeeder extends Seeder
{
    public function run(): void
    {
        if (! config('portfolio.demo.enabled', false)) {
            return;
        }

        $email = config('portfolio.demo.email');
        $password = env('DEMO_ADMIN_PASSWORD');

        if (! $password) {
            throw new RuntimeException(
                'DEMO_ADMIN_PASSWORD must be configured.'
            );
        }

        $user = User::firstOrNew(['email' => $email]);

        if ($user->exists && $user->name !== 'Demo Admin') {
            throw new RuntimeException(
                'The demo email belongs to an existing account.'
            );
        }

        $user->name = 'Demo Admin';
        $user->password = Hash::make($password);
        $user->save();

        // Invalidate existing demo tokens when reseeding.
        $user->tokens()->delete();
    }
}
