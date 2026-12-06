<?php

namespace App\Services;

use App\Models\SessionCaisse;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;

class SessionCaisseService
{
    public function all()
    {
        return SessionCaisse::with('user')->latest()->get();
    }

    // Session ouverte de l'utilisateur (ou null)
    public function courante(User $user): ?SessionCaisse
    {
        return SessionCaisse::where('user_id', $user->id)
            ->whereNull('date_cloture')->latest()->first();
    }

    // Ouvrir une session de caisse
    public function ouvrir(User $user, $fondCaisse): SessionCaisse
    {
        if ($this->courante($user)) {
            throw new \DomainException('Une session est déjà ouverte');
        }

        return SessionCaisse::create([
            'user_id' => $user->id,
            'date_ouverture' => now(),
            'fond_caisse' => $fondCaisse,
        ]);
    }

    // Fermer / clôturer une session (gérant ou caissier propriétaire)
    public function cloturer(User $user, SessionCaisse $session): array
    {
        if ($user->role !== 'gerant' && $session->user_id !== $user->id) {
            throw new AuthorizationException('Accès refusé');
        }
        if ($session->date_cloture) {
            throw new \DomainException('Session déjà clôturée');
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
