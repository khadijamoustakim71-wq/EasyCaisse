<?php

namespace App\Http\Controllers;

use App\Services\AuthService;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private AuthService $auth)
    {
    }

    public function register(Request $r)
    {
        $d = $r->validate([
            'nom' => 'required',
            'prenom' => 'required',
            'login' => 'required|unique:users',
            'password' => 'required|min:6',
            'role' => 'required|in:caissier,gerant',
        ]);

        return response()->json($this->auth->register($d), 201);
    }

    public function login(Request $r)
    {
        $c = $r->validate(['login' => 'required', 'password' => 'required']);

        $resultat = $this->auth->login($c['login'], $c['password']);
        if (!$resultat) {
            return response()->json(['message' => 'Login ou mot de passe incorrect'], 401);
        }

        return response()->json($resultat);
    }

    public function logout(Request $r)
    {
        $this->auth->logout($r->user());

        return response()->json(['message' => 'Déconnecté']);
    }

    public function me(Request $r)
    {
        return $r->user();
    }
}
