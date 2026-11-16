<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\SessionCaisseController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VenteController;
use Illuminate\Support\Facades\Route;

// --- Public ---
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// --- Utilisateurs authentifiés (Caissier + Gérant) ---
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/produits', [ProduitController::class, 'index']);
    Route::get('/produits/{produit}', [ProduitController::class, 'show']);

    Route::get('/sessions/courante', [SessionCaisseController::class, 'courante']);
    Route::post('/sessions', [SessionCaisseController::class, 'ouvrir']);
    Route::post('/sessions/{session}/cloturer', [SessionCaisseController::class, 'cloturer']);

    Route::get('/ventes', [VenteController::class, 'index']);
    Route::post('/ventes', [VenteController::class, 'store']);
    Route::get('/ventes/{vente}', [VenteController::class, 'show']);
    Route::post('/ventes/{vente}/annuler', [VenteController::class, 'annuler']);

    // --- Gérant uniquement ---
    Route::middleware('role:gerant')->group(function () {
        Route::post('/produits', [ProduitController::class, 'store']);
        Route::put('/produits/{produit}', [ProduitController::class, 'update']);
        Route::delete('/produits/{produit}', [ProduitController::class, 'destroy']);
        Route::post('/produits/{produit}/stock', [ProduitController::class, 'ajouterStock']);

        Route::get('/sessions', [SessionCaisseController::class, 'index']);

        Route::apiResource('utilisateurs', UserController::class)->parameters(['utilisateurs' => 'user']);
    });
});
