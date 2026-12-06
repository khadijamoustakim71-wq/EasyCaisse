<?php

namespace App\Http\Controllers;

use App\Models\SessionCaisse;
use App\Services\SessionCaisseService;
use Illuminate\Http\Request;

class SessionCaisseController extends Controller
{
    public function __construct(private SessionCaisseService $service)
    {
    }

    public function index()
    {
        return $this->service->all();
    }

    public function courante(Request $r)
    {
        return $this->service->courante($r->user());
    }

    public function ouvrir(Request $r)
    {
        $d = $r->validate(['fond_caisse' => 'required|numeric|min:0']);

        return response()->json($this->service->ouvrir($r->user(), $d['fond_caisse']), 201);
    }

    public function cloturer(Request $r, SessionCaisse $session)
    {
        return $this->service->cloturer($r->user(), $session);
    }
}
