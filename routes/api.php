<?php

use App\Http\Controllers\Api\V1\BiValidationController;
use Illuminate\Support\Facades\Route;

Route::post('v1/validate-bi', BiValidationController::class)
        ->middleware('throttle:10,1');