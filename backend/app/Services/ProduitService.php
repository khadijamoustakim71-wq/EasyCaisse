<?php

namespace App\Services;

use App\Models\Produit;

class ProduitService
{
    public function all()
    {
        return Produit::orderBy('nom')->get();
    }

    public function create(array $data): Produit
    {
        $data['quantite_stock'] = $data['quantite_stock'] ?? 0;

        return Produit::create($data);
    }

    public function update(Produit $produit, array $data): Produit
    {
        $produit->update($data);

        return $produit;
    }

    public function delete(Produit $produit): void
    {
        $produit->delete();
    }

    public function ajouterStock(Produit $produit, int $quantite): Produit
    {
        $produit->increment('quantite_stock', $quantite);

        return $produit->fresh();
    }
}
