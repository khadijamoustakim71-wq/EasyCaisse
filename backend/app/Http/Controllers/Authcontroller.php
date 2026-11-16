<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // S'inscrire (rôle caissier par défaut)
    public function register(Request $r)
    {
        $d = $r->validate([
            'nom' => 'required',
            'prenom' => 'required',
            'login' => 'required|unique:users',
            'password' => 'required|min:6',
        ]);
        $d['password'] = Hash::make($d['password']);
        $d['role'] = 'caissier';
        $u = User::create($d);

        return response()->json(['user' => $u, 'token' => $u->createToken('auth')->plainTextToken], 201);
    }

    // Se connecter
    public function login(Request $r)
    {
        $c = $r->validate(['login' => 'required', 'password' => 'required']);
        $u = User::where('login', $c['login'])->first();

        if (!$u || !Hash::check($c['password'], $u->password)) {
            return response()->json(['message' => 'Login ou mot de passe incorrect'], 401);
        }
        return response()->json(['user' => $u, 'token' => $u->createToken('auth')->plainTextToken]);
    }

    // Se déconnecter
    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnecté']);
    }

    public function me(Request $r)
    {
        return $r->user();
    }
}
