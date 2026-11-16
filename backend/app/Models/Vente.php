<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vente extends Model
{
    use HasFactory;

    protected $fillable = ['session_caisse_id', 'total', 'mode_paiement', 'statut'];

    public function session() { return $this->belongsTo(SessionCaisse::class, 'session_caisse_id'); }
    public function lignes() { return $this->hasMany(LigneVente::class); }
    public function ticket() { return $this->hasOne(Ticket::class); }
}
