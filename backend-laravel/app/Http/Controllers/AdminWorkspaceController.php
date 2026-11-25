<?php

namespace App\Http\Controllers;

use App\Models\AdminContactMessage;
use App\Models\Crop;
use App\Models\Farm;
use App\Models\Reservation;
use Illuminate\Http\Request;

class AdminWorkspaceController extends Controller
{
    public function overview()
    {
        return response()->json([
            'stats' => [
                'farms' => Farm::count(),
                'municipalities' => Farm::query()->whereNotNull('municipality')->distinct()->count('municipality'),
                'pending_messages' => AdminContactMessage::where('status', 'pending')->count(),
                'total_messages' => AdminContactMessage::count(),
                'pending_reservations' => Reservation::where('status', 'Pending')->count(),
                'total_reservations' => Reservation::count(),
            ],
            'recent_farms' => Farm::query()
                ->latest('id')
                ->limit(5)
                ->get(['id', 'farm_name', 'municipality', 'contact_number', 'created_at']),
            'recent_messages' => AdminContactMessage::query()
                ->with('replies:id,admin_contact_message_id,sender_type,body,created_at')
                ->latest('id')
                ->limit(5)
                ->with('farm:id,farm_name,contact_number')
                ->get(['id', 'farm_id', 'sender_name', 'reply_contact', 'message', 'topic', 'priority', 'status', 'created_at']),
            'recent_reservations' => Reservation::query()
                ->with(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality'])
                ->latest('id')
                ->limit(5)
                ->get(['id', 'farm_id', 'crop_id', 'buyer_name', 'contact_number', 'quantity', 'order_unit', 'pickup_date', 'status', 'created_at']),
        ]);
    }

    public function farms()
    {
        return response()->json([
            'data' => Farm::query()->latest('id')->get([
                'id', 'farm_name', 'owner_name', 'contact_number', 'municipality', 'address',
                'latitude', 'longitude', 'description', 'created_at',
            ]),
        ]);
    }

    public function crops()
    {
        return response()->json([
            'data' => Crop::query()
                ->with('farm:id,farm_name,municipality')
                ->latest('id')
                ->get([
                    'id', 'farm_id', 'crop_name', 'crop_variety', 'grade', 'status', 'quantity',
                    'available_quantity', 'reserved_quantity', 'minimum_order', 'minimum_order_quantity',
                    'price_per_kilo', 'price_per_sako', 'price_per_kaing', 'next_harvest_date', 'stock_confirmed_at', 'created_at',
                ]),
        ]);
    }

    public function messages()
    {
        return response()->json([
            'data' => AdminContactMessage::query()->with(['farm:id,farm_name,contact_number', 'replies:id,admin_contact_message_id,sender_type,body,created_at'])->latest()->limit(200)->get([
                'id', 'farm_id', 'sender_name', 'reply_contact', 'message', 'topic', 'priority', 'status', 'created_at', 'updated_at',
            ]),
        ]);
    }

    public function reservations()
    {
        return response()->json([
            'data' => Reservation::query()
                ->with(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality,address,contact_number'])
                ->latest('id')
                ->limit(200)
                ->get(),
        ]);
    }

    public function updateMessage(Request $request, AdminContactMessage $contactMessage)
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,read,resolved'],
        ]);

        $contactMessage->update($validated);

        return response()->json([
            'message' => 'Message status updated.',
            'data' => $contactMessage->fresh()->load('replies:id,admin_contact_message_id,sender_type,body,created_at'),
        ]);
    }
}
