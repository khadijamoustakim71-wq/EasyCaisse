<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    // S'inscrire : crée l'utilisateur et son token
    public function register(array $data): array
    {
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);

        return ['user' => $user, 'token' => $user->createToken('auth')->plainTextToken];
    }

    // Se connecter : retourne null si les informations sont fausses
    public function login(string $login, string $password): ?array
    {
        $user = User::where('login', $login)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return null;
        }

        return ['user' => $user, 'token' => $user->createToken('auth')->plainTextToken];
    }

    // Se déconnecter : supprime le token courant
    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }
}
