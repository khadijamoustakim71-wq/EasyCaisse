<?php

namespace App\Http\Controllers;

use App\Models\Vente;
use App\Services\VenteService;
use Illuminate\Http\Request;

class VenteController extends Controller
{
    public function __construct(private VenteService $service)
    {
    }

    public function index()
    {
        return $this->service->all();
    }

    public function show(Vente $vente)
    {
        return $this->service->find($vente);
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'mode_paiement' => 'required|in:especes,carte',
            'lignes' => 'required|array|min:1',
            'lignes.*.produit_id' => 'required|exists:produits,id',
            'lignes.*.quantite' => 'required|integer|min:1',
        ]);

        return response()->json($this->service->creer($r->user(), $d), 201);
    }

    public function annuler(Request $r, Vente $vente)
    {
        return $this->service->annuler($r->user(), $vente);
    }
}
