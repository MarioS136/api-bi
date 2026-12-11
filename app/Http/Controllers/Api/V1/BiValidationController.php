<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\BiValidatorService;
use Illuminate\Http\Request;

class BiValidationController extends Controller
{
    public function __invoke(Request $request, BiValidatorService $validator){
        $validated=$request->validate([
            'bi'=>'required|string|max:20',
        ]);
        $result=$validator->validate($validated['bi']);

        return response()->json($result, $result['is_valid'] ? 200 : 422);
    }
}
