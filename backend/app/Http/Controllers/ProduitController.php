<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index()
    {
        return Produit::orderBy('nom')->get();
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'nom' => 'required',
            'categorie' => 'nullable',
            'prix' => 'required|numeric|min:0',
            'quantite_stock' => 'nullable|integer|min:0',
        ]);
        $d['quantite_stock'] = $d['quantite_stock'] ?? 0;
        return response()->json(Produit::create($d), 201);
    }

    public function show(Produit $produit)
    {
        return $produit;
    }

    public function update(Request $r, Produit $produit)
    {
        $d = $r->validate([
            'nom' => 'sometimes|required',
            'categorie' => 'nullable',
            'prix' => 'sometimes|numeric|min:0',
            'quantite_stock' => 'sometimes|integer|min:0',
        ]);
        $produit->update($d);
        return $produit;
    }

    public function destroy(Produit $produit)
    {
        $produit->delete();
        return response()->json(['message' => 'Supprimé']);
    }

    // Ajouter du stock (réservé au gérant)
    public function ajouterStock(Request $r, Produit $produit)
    {
        $d = $r->validate(['quantite' => 'required|integer|min:1']);
        $produit->increment('quantite_stock', $d['quantite']);
        return $produit->fresh();
    }
}
