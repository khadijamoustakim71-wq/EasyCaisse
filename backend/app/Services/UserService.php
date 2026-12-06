<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserService
{
    public function all()
    {
        return User::orderBy('nom')->get();
    }

    public function create(array $data): User
    {
        $data['password'] = Hash::make($data['password']);

        return User::create($data);
    }

    public function update(User $user, array $data): User
    {
        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }
        $user->update($data);

        return $user;
    }

    public function delete(User $acteur, User $cible): void
    {
        if ($acteur->id === $cible->id) {
            throw new \DomainException('Vous ne pouvez pas supprimer votre propre compte');
        }
        $cible->delete();
    }
}
