<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class CropController extends Controller
{
    // Display all crops
    public function index()
    {
        $crops = Crop::all();

        return response()->json($crops);
    }

    // Add a new crop
    public function store(Request $request)
    {
        $validated = $request->validate([
            'farm_id' => ['nullable', 'integer', 'exists:farms,id'],
            'crop_name' => 'required|string|max:255',
            'crop_variety' => 'nullable|string|max:255',
            'planting_date' => 'nullable|date',
            'expected_harvest_date' => 'nullable|date',
            'quantity' => 'required|integer|min:0',
            'available_quantity' => 'nullable|integer|min:0',
            'minimum_order' => 'nullable|string|max:100',
            'minimum_order_quantity' => 'nullable|integer|min:1',
            'price_per_kilo' => 'nullable|numeric|min:0',
            'price_per_sako' => 'nullable|numeric|min:0',
            'price_per_kaing' => 'nullable|numeric|min:0',
            'grade' => 'nullable|string|max:50',
            'next_harvest_date' => 'nullable|date',
            'location' => 'nullable|string|max:255',
            'status' => 'nullable|string|max:255',
        ]);

        $validated['stock_confirmed_at'] = now();
        $crop = Crop::create($validated);

        return response()->json([
            'message' => 'Crop created successfully!',
            'data' => $crop->load('farm:id,farm_name,municipality')
        ], 201);
    }

    // Display a specific crop
    public function show(string $id)
    {
        $crop = Crop::findOrFail($id);

        return response()->json($crop);
    }

    // Update crop information
    public function update(Request $request, string $id)
    {
        $crop = DB::transaction(function () use ($request, $id) {
            $crop = Crop::query()->lockForUpdate()->findOrFail($id);
            $validated = $request->validate([
                'farm_id' => ['sometimes', 'nullable', 'integer', 'exists:farms,id'],
                'crop_name' => 'sometimes|required|string|max:255',
                'crop_variety' => 'nullable|string|max:255',
                'planting_date' => 'nullable|date',
                'expected_harvest_date' => 'nullable|date',
                'quantity' => 'sometimes|required|integer|min:0',
                'available_quantity' => 'nullable|integer|min:0',
                'minimum_order' => 'nullable|string|max:100',
                'minimum_order_quantity' => 'nullable|integer|min:1',
                'price_per_kilo' => 'nullable|numeric|min:0',
                'price_per_sako' => 'nullable|numeric|min:0',
                'price_per_kaing' => 'nullable|numeric|min:0',
                'grade' => 'nullable|string|max:50',
                'next_harvest_date' => 'nullable|date',
                'location' => 'nullable|string|max:255',
                'status' => 'nullable|string|max:255',
            ]);

            if (array_key_exists('available_quantity', $validated) || array_key_exists('quantity', $validated)) {
                $newStock = (int) ($validated['available_quantity'] ?? $validated['quantity']);
                if ($newStock < (int) $crop->reserved_quantity) {
                    abort(422, 'Stock cannot be lower than quantities already reserved.');
                }
                $validated['quantity'] = $newStock;
                $validated['available_quantity'] = $newStock;
                $validated['stock_confirmed_at'] = now();
            }

            $crop->update($validated);

            return $crop;
        });

        return response()->json([
            'message' => 'Crop updated successfully!',
            'data' => $crop->load('farm:id,farm_name,municipality')
        ]);
    }

    // Delete a crop
    public function destroy(string $id)
    {
        $crop = Crop::findOrFail($id);

        $crop->delete();

        return response()->json([
            'message' => 'Crop deleted successfully!'
        ]);
    }
}
