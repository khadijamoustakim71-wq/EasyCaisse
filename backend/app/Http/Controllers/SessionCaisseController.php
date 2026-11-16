<?php

namespace App\Http\Controllers;

use App\Models\SessionCaisse;
use Illuminate\Http\Request;

class SessionCaisseController extends Controller
{
    // Toutes les sessions (gérant)
    public function index()
    {
        return SessionCaisse::with('user')->latest()->get();
    }

    // Session ouverte de l'utilisateur connecté (ou null)
    public function courante(Request $r)
    {
        return SessionCaisse::where('user_id', $r->user()->id)
            ->whereNull('date_cloture')->latest()->first();
    }

    // Ouvrir une session de caisse
    public function ouvrir(Request $r)
    {
        $d = $r->validate(['fond_caisse' => 'required|numeric|min:0']);

        $existe = SessionCaisse::where('user_id', $r->user()->id)->whereNull('date_cloture')->exists();
        if ($existe) {
            return response()->json(['message' => 'Une session est déjà ouverte'], 422);
        }

        return response()->json(SessionCaisse::create([
            'user_id' => $r->user()->id,
            'date_ouverture' => now(),
            'fond_caisse' => $d['fond_caisse'],
        ]), 201);
    }

    // Fermer / clôturer une session (le gérant ou le caissier propriétaire)
    public function cloturer(Request $r, SessionCaisse $session)
    {
        if ($r->user()->role !== 'gerant' && $session->user_id !== $r->user()->id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }
        if ($session->date_cloture) {
            return response()->json(['message' => 'Session déjà clôturée'], 422);
        }

        $valides = $session->ventes()->where('statut', 'validee');
        $totalVentes = (clone $valides)->sum('total');
        $totalEspeces = (clone $valides)->where('mode_paiement', 'especes')->sum('total');
        $session->update(['date_cloture' => now()]);

        return [
            'session' => $session,
            'total_ventes' => $totalVentes,
            'total_especes' => $totalEspeces,
            'montant_attendu' => $session->fond_caisse + $totalEspeces,
        ];
    }
}
