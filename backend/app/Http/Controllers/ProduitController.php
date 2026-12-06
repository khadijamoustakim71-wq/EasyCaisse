<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use App\Services\ProduitService;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function __construct(private ProduitService $service)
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
            'categorie' => 'nullable',
            'prix' => 'required|numeric|min:0',
            'quantite_stock' => 'nullable|integer|min:0',
        ]);

        return response()->json($this->service->create($d), 201);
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

        return $this->service->update($produit, $d);
    }

    public function destroy(Produit $produit)
    {
        $this->service->delete($produit);

        return response()->json(['message' => 'Supprimé']);
    }

    public function ajouterStock(Request $r, Produit $produit)
    {
        $d = $r->validate(['quantite' => 'required|integer|min:1']);

        return $this->service->ajouterStock($produit, $d['quantite']);
    }
}
