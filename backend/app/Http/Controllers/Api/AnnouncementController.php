<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(): JsonResponse
    {
        $this->archiveExpired();

        $today = today('Asia/Manila');
        $now = now('Asia/Manila');

        $announcements = Announcement::query()
            ->where('is_archived', false)
            ->whereDate('expires_on', '>=', $today)
            ->where('published_at', '<=', $now)
            ->orderByDesc('published_at')
            ->get([
                'id',
                'title',
                'body',
                'published_at',
                'expires_on',
            ]);

        return response()->json(['data' => $announcements]);
    }

    public function manage(): JsonResponse
    {
        $this->archiveExpired();

        $announcements = Announcement::query()
            ->with('author:id,name')
            ->orderByDesc('published_at')
            ->get();

        return response()->json(['data' => $announcements]);
    }

    public function archived(): JsonResponse
    {
        $this->archiveExpired();

        $announcements = Announcement::query()
            ->with('author:id,name')
            ->where('is_archived', true)
            ->orderByDesc('archived_at')
            ->orderByDesc('published_at')
            ->get();

        return response()->json(['data' => $announcements]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required', 'string', 'max:10000'],
            'expires_on' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $announcement = Announcement::create([
            'title' => $validated['title'],
            'body' => $validated['body'],
            'published_at' => now('Asia/Manila'),
            'expires_on' => $validated['expires_on'],
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Announcement published.',
            'data' => $announcement->load('author:id,name'),
        ], 201);
    }

    public function update(Request $request, Announcement $announcement): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required', 'string', 'max:10000'],
            'expires_on' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $announcement->update($validated);

        return response()->json([
            'message' => 'Announcement updated.',
            'data' => $announcement->load('author:id,name'),
        ]);
    }

    public function archive(Announcement $announcement): JsonResponse
    {
        $announcement->update([
            'is_archived' => true,
            'archived_at' => now('Asia/Manila'),
        ]);

        return response()->json(['message' => 'Announcement archived.']);
    }

    public function restore(Announcement $announcement): JsonResponse
    {
        if ($announcement->expires_on->lt(today('Asia/Manila'))) {
            return response()->json([
                'message' => 'This announcement has expired. Edit its expiry date before restoring it.',
            ], 422);
        }

        $announcement->update([
            'is_archived' => false,
            'archived_at' => null,
        ]);

        return response()->json(['message' => 'Announcement restored.']);
    }

    private function archiveExpired(): void
    {
        Announcement::query()
            ->where('is_archived', false)
            ->whereDate('expires_on', '<', today('Asia/Manila'))
            ->update([
                'is_archived' => true,
                'archived_at' => now('Asia/Manila'),
            ]);
    }
}
