<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(private UserService $service)
    {
    }

    public function index()
    {
        return $this->service->all();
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

        return response()->json($this->service->create($d), 201);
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

        return $this->service->update($user, $d);
    }

    public function destroy(Request $r, User $user)
    {
        $this->service->delete($r->user(), $user);

        return response()->json(['message' => 'Supprimé']);
    }
}
