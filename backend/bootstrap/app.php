<?php

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // alias utilisé dans routes/api.php : ->middleware('role:gerant')
        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Erreurs métier lancées par les Services -> réponse JSON 422
        $exceptions->render(function (\DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        });

        // Accès refusé lancé par les Services -> réponse JSON 403
        $exceptions->render(function (AuthorizationException $e) {
            return response()->json(['message' => 'Accès refusé'], 403);
        });
    })->create();
