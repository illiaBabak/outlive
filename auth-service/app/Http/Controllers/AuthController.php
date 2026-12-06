<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;

final class AuthController extends Controller {
    public function index() {
        return response()->json([
            'text' => 'Hello from Laravel!'
        ]);
    }
}