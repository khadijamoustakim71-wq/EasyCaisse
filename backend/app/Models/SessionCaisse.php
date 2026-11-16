<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SessionCaisse extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'date_ouverture', 'date_cloture', 'fond_caisse'];

    protected $casts = [
        'date_ouverture' => 'datetime',
        'date_cloture' => 'datetime',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function ventes() { return $this->hasMany(Vente::class); }
}
