<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use App\Models\SessionCaisse;
use App\Models\Vente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VenteController extends Controller
{
    public function index()
    {
        return Vente::with('lignes.produit', 'ticket')->latest()->get();
    }

    public function show(Vente $vente)
    {
        return $vente->load('lignes.produit', 'ticket');
    }

    // Enregistrer une vente + générer le ticket
    public function store(Request $r)
    {
        $d = $r->validate([
            'mode_paiement' => 'required|in:especes,carte',
            'lignes' => 'required|array|min:1',
            'lignes.*.produit_id' => 'required|exists:produits,id',
            'lignes.*.quantite' => 'required|integer|min:1',
        ]);

        $session = SessionCaisse::where('user_id', $r->user()->id)
            ->whereNull('date_cloture')->latest()->first();
        if (!$session) {
            return response()->json(['message' => "Ouvrez d'abord une session de caisse"], 422);
        }

        return DB::transaction(function () use ($d, $session) {
            $vente = Vente::create([
                'session_caisse_id' => $session->id,
                'mode_paiement' => $d['mode_paiement'],
                'statut' => 'validee',
                'total' => 0,
            ]);

            $total = 0;
            foreach ($d['lignes'] as $l) {
                $p = Produit::lockForUpdate()->find($l['produit_id']);
                if ($p->quantite_stock < $l['quantite']) {
                    abort(422, "Stock insuffisant pour {$p->nom}");
                }
                $p->decrement('quantite_stock', $l['quantite']);
                $vente->lignes()->create([
                    'produit_id' => $p->id,
                    'quantite' => $l['quantite'],
                    'prix_unitaire' => $p->prix,
                ]);
                $total += $p->prix * $l['quantite'];
            }

            $vente->update(['total' => $total]);
            $vente->ticket()->create([
                'numero' => 'T' . date('Ymd') . '-' . str_pad($vente->id, 5, '0', STR_PAD_LEFT),
            ]);

            return response()->json($vente->load('lignes.produit', 'ticket'), 201);
        });
    }

    // Annuler une vente (le stock est remis)
    public function annuler(Request $r, Vente $vente)
    {
        if ($r->user()->role !== 'gerant' && $vente->session->user_id !== $r->user()->id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }
        if ($vente->statut === 'annulee') {
            return response()->json(['message' => 'Vente déjà annulée'], 422);
        }

        DB::transaction(function () use ($vente) {
            foreach ($vente->lignes as $l) {
                $l->produit->increment('quantite_stock', $l->quantite);
            }
            $vente->update(['statut' => 'annulee']);
        });

        return $vente->fresh()->load('lignes.produit', 'ticket');
    }
}
