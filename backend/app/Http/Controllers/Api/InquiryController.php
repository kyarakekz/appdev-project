<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class InquiryController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:10000'],
        ]);

        $inquiry = Inquiry::create([
            ...$validated,
            'status' => 'New',
            'is_archived' => false,
        ]);

        return response()->json([
            'message' => 'Your inquiry was sent to MTCAO.',
            'data' => $inquiry,
        ], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Inquiry::query()
                ->where('is_archived', false)
                ->latest()
                ->get(),
        ]);
    }

    public function archived(): JsonResponse
    {
        return response()->json([
            'data' => Inquiry::query()
                ->where('is_archived', true)
                ->latest()
                ->get(),
        ]);
    }

    public function updateStatus(Request $request, Inquiry $inquiry): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['New', 'In Progress', 'Resolved']),
            ],
        ]);

        $inquiry->update($validated);

        return response()->json([
            'message' => 'Inquiry status updated.',
            'data' => $inquiry->fresh(),
        ]);
    }

    public function archive(Inquiry $inquiry): JsonResponse
    {
        $inquiry->update(['is_archived' => true]);

        return response()->json([
            'message' => 'Inquiry archived.',
        ]);
    }

    public function restore(Inquiry $inquiry): JsonResponse
    {
        $inquiry->update(['is_archived' => false]);

        return response()->json([
            'message' => 'Inquiry restored.',
            'data' => $inquiry->fresh(),
        ]);
    }
}