<?php

namespace Database\Seeders;

use App\Models\Farm;
use Illuminate\Database\Seeder;

class PublicOrientalMindoroFruitFarmsSeeder extends Seeder
{
    /** Add publicly documented fruit farms as directory entries; do not create stock listings. */
    public function run(): void
    {
        $farms = [
            [
                'farm_name' => 'Artemisium Farms',
                'owner_name' => 'Artemisium Agri-Trading',
                'contact_number' => '+639171772915',
                'address' => 'Malabo, Victoria, Oriental Mindoro, Philippines, 5205',
                'municipality' => 'Victoria',
                'barangay' => 'Malabo',
                // OSM locality point for Malabo barangay, not a surveyed farm entrance.
                'latitude' => 13.16525,
                'longitude' => 121.30593,
                'google_maps_link' => 'https://www.google.com/maps/search/?api=1&query=Artemisium+Farms+Malabo+Victoria+Oriental+Mindoro',
                'description' => 'The farm identifies itself as a local fruit producer and lists fruit products including calamansi, dalandan, guyabano, pineapple, pomelo, and watermelon products. Map pin is an approximate Malabo barangay reference point, not a surveyed farm entrance. Wholesale stock and prices are not confirmed; contact the farm before arranging a purchase.',
            ],
            [
                'farm_name' => 'Willandaise Agri-Farm School Corp.',
                'owner_name' => 'Willandaise Agri-Farm School Corp.',
                'contact_number' => '+639053555294',
                'address' => 'Sitio Bailan, Brgy. Mabuhay, Roxas, Oriental Mindoro',
                'municipality' => 'Roxas',
                'barangay' => 'Mabuhay',
                // OSM locality point for Mabuhay barangay, not a surveyed farm entrance.
                'latitude' => 12.63956,
                'longitude' => 121.46514,
                'google_maps_link' => 'https://www.google.com/maps/search/?api=1&query=Willandaise+Agri-Farm+School+Sitio+Bailan+Mabuhay+Roxas+Oriental+Mindoro',
                'description' => 'Public ATI and municipal sources document fruit crops including dragon fruit and rambutan. Map pin is an approximate Mabuhay barangay reference point, not a surveyed farm entrance. Wholesale stock and prices are not confirmed; contact the farm before visiting or arranging a purchase.',
            ],
            [
                'farm_name' => 'Oriental Mindoro Provincial Demonstration Farm',
                'owner_name' => 'Oriental Mindoro Provincial Government',
                'contact_number' => null,
                'address' => 'Brgy. Merit, Victoria, Oriental Mindoro',
                'municipality' => 'Victoria',
                'barangay' => 'Merit',
                // OSM locality point for Merit barangay, not a surveyed farm entrance.
                'latitude' => 13.10975,
                'longitude' => 121.30526,
                'google_maps_link' => 'https://www.google.com/maps/search/?api=1&query=Provincial+Demonstration+Farm+Merit+Victoria+Oriental+Mindoro',
                'description' => 'Provincial demonstration farm and tropical fruit orchard documented by the Oriental Mindoro Agri-Infohub and Provincial Government. Map pin is an approximate Merit barangay reference point, not a surveyed farm entrance. No wholesale stock or reservation availability is confirmed.',
            ],
        ];

        foreach ($farms as $attributes) {
            Farm::updateOrCreate(
                ['farm_name' => $attributes['farm_name']],
                $attributes,
            );
        }
    }
}
