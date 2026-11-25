<?php

namespace App\Http\Controllers;

use App\Models\Farm;
use App\Services\MindoroLocationService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FarmController extends Controller
{
    // Display all farms
    public function index()
    {
        return response()->json([
            'message' => 'Farm records retrieved successfully!',
            'data' => Farm::query()->get([
                'id', 'farm_name', 'municipality', 'address', 'latitude', 'longitude', 'contact_number', 'description', 'google_maps_link',
            ])
        ], 200);
    }

    // Farm listings are created only from the authenticated admin workspace.
    public function storeAdmin(Request $request)
    {
        $orientalMunicipalities = MindoroLocationService::getMunicipalities()['Oriental Mindoro'];
        $validated = $request->validate([
            'farm_name' => 'required|string|max:255',
            'owner_name' => 'required|string|max:255',
            'contact_number' => 'nullable|string|max:30',
            'municipality' => ['required', 'string', Rule::in($orientalMunicipalities)],
            'address' => 'required|string|max:1000',
            'latitude' => 'required|numeric|between:12.15,13.75',
            'longitude' => 'required|numeric|between:120.7,122.05',
            'description' => 'nullable|string|max:2000',
        ]);

        $farm = Farm::create($validated);

        return response()->json([
            'message' => 'Farm added to the directory.',
            'data' => $farm,
        ], 201);
    }

    // Display a specific farm
    public function show(string $id)
    {
        $farm = Farm::findOrFail($id);

        return response()->json([
            'message' => 'Farm record retrieved successfully!',
            'data' => $farm
        ], 200);
    }

    // Update farm information
    public function update(Request $request, string $id)
    {
        $farm = Farm::findOrFail($id);

        $validated = $request->validate([
            'farm_name' => 'sometimes|required|string|max:255',
            'owner_name' => 'sometimes|required|string|max:255',
            'contact_number' => 'nullable|string|max:30',
            'address' => 'sometimes|required|string',
            'latitude' => 'sometimes|required|numeric|between:-90,90',
            'longitude' => 'sometimes|required|numeric|between:-180,180',
            'description' => 'nullable|string',
        ]);

        $farm->update($validated);

        return response()->json([
            'message' => 'Farm updated successfully!',
            'data' => $farm
        ], 200);
    }

    // Delete a farm
    public function destroy(string $id)
    {
        $farm = Farm::findOrFail($id);

        $farm->delete();

        return response()->json([
            'message' => 'Farm deleted successfully!'
        ], 200);
    }
}
