<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AboutPage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AboutPageController extends Controller
{
    private function getOrCreatePage(): AboutPage
    {
        $page = AboutPage::find(1);

        if (!$page) {
            $page = AboutPage::create([
                'title' => 'About Us',
                'content' => 'The Municipal Tourism, Culture & Arts Office of Bulan supports visitors and the community with local tourism information and services.',
            ]);
        }

        return $page;
    }

    public function show(): JsonResponse
    {
        return response()->json([
            'data' => $this->getOrCreatePage(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'content' => ['required', 'string', 'max:20000'],
        ]);

        $page = $this->getOrCreatePage();
        $page->update($validated);

        return response()->json([
            'message' => 'About Us content updated successfully.',
            'data' => $page->fresh(),
        ]);
    }
}