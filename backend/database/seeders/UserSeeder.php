<?php

namespace Database\Seeders;

use App\Models\Produit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Premier gérant : login = admin / mot de passe = admin123
        User::updateOrCreate(['login' => 'admin'], [
            'nom' => 'Admin',
            'prenom' => 'Gérant',
            'password' => Hash::make('admin123'),
            'role' => 'gerant',
        ]);

        // Un caissier de test : login = caissier / mot de passe = caissier123
        User::updateOrCreate(['login' => 'caissier'], [
            'nom' => 'Caissier',
            'prenom' => 'Test',
            'password' => Hash::make('caissier123'),
            'role' => 'caissier',
        ]);

        // Quelques produits d'exemple
        foreach ([
            ['Lait', 'Produits laitiers', 7, 42],
            ['Pain', 'Boulangerie', 1.5, 120],
            ['Sucre', 'Épicerie', 8, 35],
            ['Café', 'Épicerie', 25, 18],
            ['Eau 1,5 L', 'Boissons', 6, 60],
        ] as [$nom, $cat, $prix, $stock]) {
            Produit::firstOrCreate(['nom' => $nom], [
                'categorie' => $cat, 'prix' => $prix, 'quantite_stock' => $stock,
            ]);
        }
    }
}
