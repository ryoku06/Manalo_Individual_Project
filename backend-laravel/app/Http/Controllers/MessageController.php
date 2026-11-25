<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function buyers()
    {
        return User::query()->orderBy('name')->get(['id', 'name', 'email']);
    }

    public function index(Request $request)
    {
        $query = Message::with(['buyer:id,name,email', 'sender:id,name'])->oldest();

        return $query->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:4000'],
            'buyer_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $buyerId = (int) $validated['buyer_id'];
        $buyer = User::findOrFail($buyerId);

        $message = Message::create([
            'buyer_id' => $buyerId,
            'sender_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        return response()->json($message->load(['buyer:id,name,email', 'sender:id,name']), 201);
    }
}
