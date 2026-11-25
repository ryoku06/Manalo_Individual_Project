<?php

namespace App\Services;

class MindoroLocationService
{
    /**
     * Get all municipalities and barangays in Mindoro
     */
    public static function getLocations()
    {
        return [
            'Oriental Mindoro' => [
                'Calapan City' => [
                    'Balagasan', 'Balite', 'Bayanan I', 'Bayanan II', 'Biga', 'Bondoc',
                    'Bucayao', 'Buhuan', 'Bulusan', 'Calero', 'Camilmil', 'Canubing I',
                    'Canubing II', 'Comunal', 'Gulod', 'Gutad', 'Ibaba East', 'Ibaba West',
                    'Ilaya', 'Lalud', 'Lazareto', 'Libis', 'Lumang Bayan', 'Mahal na Pangalan',
                    'Malad', 'Masipit', 'Nag-iba I', 'Nag-iba II', 'Pachoca', 'Palhi',
                    'Parang', 'Puting Buhangin', 'Putingtubig', 'San Antonio', 'San Vicente Central',
                    'San Vicente East', 'San Vicente North', 'San Vicente South', 'San Vicente West',
                    'Santa Cruz', 'Santa Isabel', 'Santa Maria Village', 'Santa Rita', 'Santo Niño',
                    'Sapul', 'Salong', 'Silonay', 'Suqui', 'Tawagan', 'Tawiran', 'Tibag',
                    'Wawa', 'Poblacion',
                ],
                'Baco' => ['population varies by barangay'],
                'Naujan' => ['population varies by barangay'],
                'Victoria' => ['population varies by barangay'],
                'Socorro' => ['population varies by barangay'],
                'Pinamalayan' => ['population varies by barangay'],
                'Pola' => ['population varies by barangay'],
                'Gloria' => ['population varies by barangay'],
                'Bansud' => ['population varies by barangay'],
                'Bongabong' => ['population varies by barangay'],
                'Roxas' => ['population varies by barangay'],
                'Mansalay' => ['population varies by barangay'],
                'Bulalacao' => ['population varies by barangay'],
                'Puerto Galera' => ['population varies by barangay'],
                'San Teodoro' => ['population varies by barangay'],
            ],
            'Occidental Mindoro' => [
                'Mamburao' => ['Barangays of Mamburao'],
                'Paluan' => ['Barangays of Paluan'],
                'Abra de Ilog' => ['Barangays of Abra de Ilog'],
                'Calintaan' => ['Barangays of Calintaan'],
                'Looc' => ['Barangays of Looc'],
                'Lubang' => ['Barangays of Lubang'],
                'Magsaysay' => ['Barangays of Magsaysay'],
                'Rizal' => ['Barangays of Rizal'],
                'Sablayan' => ['Barangays of Sablayan'],
                'San Jose' => ['Barangays of San Jose'],
                'Santa Cruz' => ['Barangays of Santa Cruz'],
            ],
        ];
    }

    /**
     * Get simplified list of municipalities only
     */
    public static function getMunicipalities()
    {
        return [
            'Oriental Mindoro' => [
                'Calapan City',
                'Baco',
                'Naujan',
                'Victoria',
                'Socorro',
                'Pinamalayan',
                'Pola',
                'Gloria',
                'Bansud',
                'Bongabong',
                'Roxas',
                'Mansalay',
                'Bulalacao',
                'Puerto Galera',
                'San Teodoro',
            ],
            'Occidental Mindoro' => [
                'Mamburao',
                'Paluan',
                'Abra de Ilog',
                'Calintaan',
                'Looc',
                'Lubang',
                'Magsaysay',
                'Rizal',
                'Sablayan',
                'San Jose',
                'Santa Cruz',
            ],
        ];
    }

    /**
     * Get contact methods preference order
     */
    public static function getContactMethods()
    {
        return [
            'SMS' => 'Text message (Recommended - best signal)',
            'Call' => 'Phone call',
            'Facebook Messenger' => 'FB Messenger (Popular)',
            'Viber' => 'Viber',
            'WhatsApp' => 'WhatsApp',
            'Email' => 'Email (Least reliable)',
        ];
    }

    /**
     * Get local unit standards
     */
    public static function getLocalUnits()
    {
        return [
            'units' => [
                'kilo' => [
                    'name' => 'Kilo',
                    'symbol' => 'kg',
                    'description' => 'Kilogram',
                ],
                'sako' => [
                    'name' => 'Sako',
                    'symbol' => 'sako',
                    'description' => 'Sack (typically 50 kg)',
                    'typical_weight_kg' => 50,
                ],
                'kaing' => [
                    'name' => 'Kaing',
                    'symbol' => 'kaing',
                    'description' => 'Basket (typically 10 kg)',
                    'typical_weight_kg' => 10,
                ],
                'ganta' => [
                    'name' => 'Ganta',
                    'symbol' => 'ganta',
                    'description' => 'Traditional measure (~3 liters)',
                    'typical_weight_kg' => 2.5,
                ],
            ],
            'conversion_reference' => [
                '1 sako' => '50 kilos (standard)',
                '1 kaing' => '10 kilos (standard)',
                '1 ganta' => '2.5 kilos (varies by crop)',
                '5 kaing' => '1 sako',
            ],
        ];
    }

    /**
     * Get vehicle types for access
     */
    public static function getVehicleTypes()
    {
        return [
            'Motorcycle' => 'Motor',
            'Tricycle' => 'Tricycle (small load)',
            'Multicab' => 'Multicab (medium load)',
            'L300/Van' => 'L300/Van',
            'Small Truck' => 'Small truck (up to 1 ton)',
            'Large Truck' => 'Large truck (6-wheeler)',
            '4x4 Vehicle' => '4x4 (rough roads)',
        ];
    }

    /**
     * Get road condition types
     */
    public static function getRoadConditions()
    {
        return [
            'Paved' => 'Paved/Cemented road - All vehicles',
            'Gravel' => 'Gravel road - Most vehicles',
            'Rough' => 'Rough road - 4x4 or motorcycle recommended',
            'Muddy (Rainy)' => 'Becomes muddy in rain - 4x4 needed',
        ];
    }

    /**
     * Get pickup time slots
     */
    public static function getPickupTimeSlots()
    {
        return [
            '8:00 AM - 10:00 AM' => 'Morning (8-10 AM)',
            '10:00 AM - 12:00 PM' => 'Late Morning (10-12 PM)',
            '1:00 PM - 3:00 PM' => 'Afternoon (1-3 PM)',
            '3:00 PM - 5:00 PM' => 'Late Afternoon (3-5 PM)',
        ];
    }

    /**
     * Get payment methods accepted
     */
    public static function getPaymentMethods()
    {
        return [
            'Cash' => 'Cash on pickup',
            'GCash' => 'GCash',
            'Maya' => 'Maya (PayMaya)',
            'Bank Transfer' => 'Bank transfer (BPI, BDO, Landbank)',
            'Paluwagan' => 'Credit terms (for regular buyers)',
        ];
    }

    /**
     * Generate confirmation code
     */
    public static function generateConfirmationCode()
    {
        $date = date('ymd'); // YYMMDD
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $random = '';
        for ($index = 0; $index < 10; $index++) {
            $random .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }

        return "MND{$date}-{$random}";
    }
}
