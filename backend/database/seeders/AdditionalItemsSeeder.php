<?php

namespace Database\Seeders;

use App\Models\Item;
use Illuminate\Database\Seeder;

class AdditionalItemsSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            'Wired Microphone',
            'Wireless Microphone',
            'Projector',
        ];

        foreach ($items as $itemName) {
            Item::firstOrCreate(
                ['item_name' => $itemName],
                [
                    'category' => 'Equipment',
                    'condition_before' => 'Good',
                    'availability_status' => 'Available',
                    'is_archived' => false,
                ]
            );
        }
    }
}