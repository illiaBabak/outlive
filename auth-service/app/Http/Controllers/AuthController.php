<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

final class AuthController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'text' => 'Hello from Laravel!',
        ]);
    }
}
