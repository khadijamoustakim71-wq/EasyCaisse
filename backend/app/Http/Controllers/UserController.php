<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::orderBy('nom')->get();
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'nom' => 'required',
            'prenom' => 'required',
            'login' => 'required|unique:users',
            'password' => 'required|min:6',
            'role' => 'required|in:caissier,gerant',
        ]);
        $d['password'] = Hash::make($d['password']);
        return response()->json(User::create($d), 201);
    }

    public function show(User $user)
    {
        return $user;
    }

    public function update(Request $r, User $user)
    {
        $d = $r->validate([
            'nom' => 'sometimes|required',
            'prenom' => 'sometimes|required',
            'login' => 'sometimes|required|unique:users,login,' . $user->id,
            'password' => 'nullable|min:6',
            'role' => 'sometimes|in:caissier,gerant',
        ]);
        if (!empty($d['password'])) {
            $d['password'] = Hash::make($d['password']);
        } else {
            unset($d['password']);
        }
        $user->update($d);
        return $user;
    }

    public function destroy(Request $r, User $user)
    {
        if ($user->id === $r->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte'], 422);
        }
        $user->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}
