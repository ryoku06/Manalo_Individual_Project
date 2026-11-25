<?php

namespace App\Http\Controllers;

use App\Models\AdminContactMessage;
use Illuminate\Http\Request;

class AdminContactMessageController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sender_name' => ['required', 'string', 'max:120'],
            'reply_contact' => [
                'required', 'string', 'max:160',
                function (string $attribute, mixed $value, \Closure $fail) {
                    $isEmail = filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
                    $phoneDigits = preg_replace('/\D/', '', (string) $value);
                    if (! $isEmail && strlen($phoneDigits) < 7) {
                        $fail('Enter a valid email address or phone number so the admin can contact you.');
                    }
                },
            ],
            'farm_id' => ['nullable', 'integer', 'exists:farms,id'],
            'message' => ['required', 'string', 'max:4000'],
            'topic' => ['required', 'string', 'in:general,farm,reservation,availability,technical,other'],
            'priority' => ['required', 'string', 'in:normal,urgent'],
        ]);

        $contactMessage = AdminContactMessage::create($validated);

        return response()->json([
            'message' => 'Your message was received. The admin will contact you using the details you provided.',
            'id' => $contactMessage->id,
        ], 201);
    }
}
