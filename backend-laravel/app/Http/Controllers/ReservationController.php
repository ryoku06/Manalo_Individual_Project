<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Crop;
use App\Notifications\ReservationStatusUpdated;
use App\Services\MindoroLocationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function availableCrops()
    {
        $crops = Crop::query()
            ->whereNotNull('farm_id')
            ->whereRaw('LOWER(status) IN (?, ?, ?)', ['available', 'ready', 'ready for harvest'])
            ->with('farm:id,farm_name,municipality,address,latitude,longitude,contact_number')
            ->get([
                'id', 'farm_id', 'crop_name', 'crop_variety', 'grade', 'quantity',
                'available_quantity', 'reserved_quantity', 'stock_confirmed_at', 'price_per_kilo', 'price_per_sako',
                'price_per_kaing', 'minimum_order', 'status', 'next_harvest_date', 'season',
            ])
            ->map(function (Crop $crop) {
                $stock = $this->stockQuantity($crop);
                $crop->setAttribute('available_units', max(0, $stock - (int) $crop->reserved_quantity));
                $rule = $this->wholesaleRule($crop);
                $crop->setAttribute('wholesale_unit', $rule['unit']);
                $crop->setAttribute('wholesale_minimum_quantity', $rule['quantity']);

                return $crop;
            })
            ->filter(fn (Crop $crop) => $crop->available_units >= $crop->wholesale_minimum_quantity && $crop->farm !== null)
            ->values();

        return response()->json(['data' => $crops]);
    }

    public function trackPublic(string $confirmationCode)
    {
        $code = strtoupper(trim($confirmationCode));
        $reservation = Reservation::query()
            ->where('confirmation_code', $code)
            ->with(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality'])
            ->first();

        if (! $reservation) {
            return response()->json(['message' => 'No reservation was found for that reference code.'], 404);
        }

        return response()->json([
            'data' => $reservation->only([
                'confirmation_code', 'status', 'rejection_reason', 'quantity', 'order_unit',
                'pickup_date', 'created_at', 'updated_at',
            ]) + [
                'crop' => $reservation->crop,
                'farm' => $reservation->farm,
            ],
        ]);
    }

    public function storePublic(Request $request)
    {
        $validated = $request->validate([
            'buyer_name' => ['required', 'string', 'max:255'],
            'contact_number' => ['required', 'string', 'max:50'],
            'farm_id' => ['required', 'integer', 'exists:farms,id'],
            'crop_id' => ['required', 'integer', 'exists:crops,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'order_unit' => ['required', 'string', 'in:kilo,sako,kaing,ganta'],
            'pickup_date' => ['required', 'date', 'after_or_equal:today'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $reservation = DB::transaction(function () use ($validated) {
            $crop = Crop::query()->lockForUpdate()->findOrFail($validated['crop_id']);
            $availableStatuses = ['available', 'ready', 'ready for harvest'];
            if ((int) $crop->farm_id !== (int) $validated['farm_id'] || ! in_array(strtolower($crop->status), $availableStatuses, true)) {
                abort(422, 'This harvest is no longer available at the selected farm. Please choose another one.');
            }

            $stock = $this->stockQuantity($crop);
            $availableUnits = max(0, $stock - (int) $crop->reserved_quantity);
            $wholesaleRule = $this->wholesaleRule($crop);
            if ($validated['order_unit'] !== $wholesaleRule['unit']) {
                abort(422, 'This crop is sold wholesale by '.$wholesaleRule['unit'].' only.');
            }
            if ((int) $validated['quantity'] < $wholesaleRule['quantity']) {
                abort(422, 'The minimum wholesale order is '.$wholesaleRule['quantity'].' '.$wholesaleRule['unit'].'.');
            }
            if ((int) $validated['quantity'] > $availableUnits) {
                abort(422, 'The requested quantity is greater than the farm’s currently available amount.');
            }

            $reservation = Reservation::create([
                ...$validated,
                'user_id' => null,
                'status' => 'Pending',
                'confirmation_code' => MindoroLocationService::generateConfirmationCode(),
                'checkin_status' => 'pending',
            ]);

            $crop->reserved_quantity = (int) $crop->reserved_quantity + (int) $validated['quantity'];
            $crop->save();

            return $reservation;
        });

        return response()->json([
            'message' => 'Reservation request sent to the selected farm. The farm will confirm availability.',
            'data' => $reservation->load(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality,address,contact_number']),
            'confirmation_code' => $reservation->confirmation_code,
        ], 201);
    }

    private function wholesaleRule(Crop $crop): array
    {
        $minimumOrder = strtolower((string) $crop->minimum_order);
        $unit = null;
        $textQuantity = 0;
        if (preg_match('/(\d+)\s*(kilo|kilos|kg|sako|sacks?|kaing|kaings|ganta|gantas)/', $minimumOrder, $matches)) {
            $textQuantity = (int) $matches[1];
            $unit = match ($matches[2]) {
                'kilo', 'kilos', 'kg' => 'kilo',
                'kaing', 'kaings' => 'kaing',
                'ganta', 'gantas' => 'ganta',
                default => 'sako',
            };
        }
        $unit ??= 'sako';
        $quantity = max(1, $textQuantity, (int) $crop->minimum_order_quantity);

        return ['unit' => $unit, 'quantity' => $quantity];
    }

    private function stockQuantity(Crop $crop): int
    {
        if ($crop->farm_id && $crop->available_quantity !== null) {
            return max(0, (int) $crop->available_quantity);
        }

        return max(0, (int) $crop->available_quantity, (int) $crop->quantity);
    }

    public function index()
    {
        return Reservation::with(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality'])
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'buyer_name' => ['required', 'string', 'max:255'],
            'contact_number' => ['required', 'string', 'max:50'],
            'crop_id' => ['required', 'integer', 'exists:crops,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'pickup_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
            // Mindoro-specific fields
            'buyer_municipality' => ['nullable', 'string', 'max:255'],
            'buyer_barangay' => ['nullable', 'string', 'max:255'],
            'buyer_contact_method' => ['nullable', 'string', 'in:SMS,Call,Facebook Messenger,Viber,WhatsApp,Email'],
            'buyer_alternative_contact' => ['nullable', 'string', 'max:50'],
            'buyer_facebook' => ['nullable', 'string', 'max:255'],
            'buyer_viber' => ['nullable', 'string', 'max:50'],
            'best_time_to_contact' => ['nullable', 'string', 'max:255'],
            'order_unit' => ['nullable', 'string', 'in:kilo,sako,kaing,ganta'],
            'quantity_in_kilos' => ['nullable', 'integer', 'min:1'],
            'pickup_time_slot' => ['nullable', 'string', 'max:255'],
            'vehicle_type' => ['nullable', 'string', 'max:255'],
            'vehicle_plate_number' => ['nullable', 'string', 'max:50'],
            'number_of_helpers' => ['nullable', 'integer', 'min:0'],
        ]);

        $reservation = DB::transaction(function () use ($validated, $request) {
            $crop = Crop::query()->lockForUpdate()->findOrFail($validated['crop_id']);
            $rule = $this->wholesaleRule($crop);
            $unit = $validated['order_unit'] ?? $rule['unit'];
            if ($crop->farm_id && (! in_array(strtolower($crop->status), ['available', 'ready', 'ready for harvest'], true) || $unit !== $rule['unit'])) {
                abort(422, 'This harvest is not available for reservation using the selected wholesale unit.');
            }
            if ((int) $validated['quantity'] < $rule['quantity']) {
                abort(422, 'The minimum wholesale order is '.$rule['quantity'].' '.$rule['unit'].'.');
            }

            $available = max(0, $this->stockQuantity($crop) - (int) $crop->reserved_quantity);
            if ((int) $validated['quantity'] > $available) {
                abort(422, 'The requested quantity is greater than the currently available stock.');
            }

            $validated['farm_id'] = $crop->farm_id;
            $validated['order_unit'] = $unit;
            $validated['user_id'] = $request->user()->id;
            $validated['status'] = 'Pending';
            $validated['confirmation_code'] = MindoroLocationService::generateConfirmationCode();
            $validated['checkin_status'] = 'pending';
            $reservation = Reservation::create($validated);

            $crop->reserved_quantity = (int) $crop->reserved_quantity + (int) $validated['quantity'];
            $crop->save();

            return $reservation;
        });

        return response()->json([
            'message' => 'Buyer reservation created successfully.',
            'data' => $reservation->load(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality']),
            'confirmation_code' => $validated['confirmation_code'],
        ], 201);
    }

    public function notifications(Request $request)
    {
        return $request->user()->notifications()
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                ...$notification->data,
                'created_at' => $notification->created_at,
                'read_at' => $notification->read_at,
            ]);
    }

    public function markNotificationsRead(Request $request)
    {
        $request->user()->unreadNotifications->each->markAsRead();

        return response()->noContent();
    }

    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:Pending,Confirmed,Ready for Pickup,Completed,Cancelled,Rejected'],
            'rejection_reason' => ['required_if:status,Rejected', 'nullable', 'string', 'max:2000'],
        ]);

        $previousStatus = null;
        $previousReason = null;
        $reservation = DB::transaction(function () use ($id, $validated, &$previousStatus, &$previousReason) {
            $reservation = Reservation::query()->lockForUpdate()->findOrFail($id);
            $previousStatus = $reservation->status;
            $previousReason = $reservation->rejection_reason;
            $nextStatus = $validated['status'];
            $crop = Crop::query()->lockForUpdate()->find($reservation->crop_id);

            if ($crop) {
                $activeStatuses = ['Pending', 'Confirmed', 'Ready for Pickup'];
                $wasActive = in_array($previousStatus, $activeStatuses, true);
                $willBeActive = in_array($nextStatus, $activeStatuses, true);
                $wasCompleted = $previousStatus === 'Completed';
                $willBeCompleted = $nextStatus === 'Completed';
                $quantity = (int) $reservation->quantity;
                $reserved = max(0, (int) $crop->reserved_quantity);
                $stock = $this->stockQuantity($crop);

                if ($wasCompleted && ! $willBeCompleted) {
                    $crop->quantity = (int) $crop->quantity + $quantity;
                    $crop->available_quantity = $stock + $quantity;
                } elseif (! $wasCompleted && $willBeCompleted) {
                    if (! $wasActive && ($stock - $reserved) < $quantity) {
                        abort(422, 'There is not enough available stock to complete this reservation.');
                    }
                    $crop->quantity = max(0, (int) $crop->quantity - $quantity);
                    $crop->available_quantity = max(0, $stock - $quantity);
                }

                if ($wasActive && ! $willBeActive) {
                    $reserved = max(0, $reserved - $quantity);
                } elseif (! $wasActive && $willBeActive) {
                    $restoredCompletedReservation = $wasCompleted;
                    if (! $restoredCompletedReservation && ($stock - $reserved) < $quantity) {
                        abort(422, 'There is not enough available stock to reopen this reservation.');
                    }
                    $reserved += $quantity;
                }

                $crop->reserved_quantity = $reserved;
                $crop->save();
            }

            $changes = ['status' => $nextStatus];
            if ($nextStatus === 'Rejected') {
                $changes['rejection_reason'] = $validated['rejection_reason'] ?? null;
            } else {
                $changes['rejection_reason'] = null;
            }
            $reservation->update($changes);

            return $reservation;
        });

        if ($reservation->user && (
            $previousStatus !== $reservation->status || $previousReason !== $reservation->rejection_reason
        )) {
            $reservation->user->notify(new ReservationStatusUpdated(
                $reservation->load('crop:id,crop_name,crop_variety'),
                $previousStatus,
            ));
        }

        return response()->json([
            'message' => 'Reservation status updated successfully.',
            'data' => $reservation->load(['crop:id,crop_name,crop_variety', 'farm:id,farm_name,municipality']),
        ]);
    }
}
