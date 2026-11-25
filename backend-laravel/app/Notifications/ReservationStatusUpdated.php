<?php

namespace App\Notifications;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ReservationStatusUpdated extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Reservation $reservation,
        private readonly string $previousStatus,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $cropName = $this->reservation->crop?->crop_name ?? 'your crop';
        $message = $this->reservation->status === 'Rejected'
            ? "Your {$cropName} reservation was rejected."
            : "Your {$cropName} reservation status changed to {$this->reservation->status}.";

        return [
            'reservation_id' => $this->reservation->id,
            'crop_name' => $cropName,
            'previous_status' => $this->previousStatus,
            'status' => $this->reservation->status,
            'rejection_reason' => $this->reservation->rejection_reason,
            'message' => $message,
        ];
    }
}
