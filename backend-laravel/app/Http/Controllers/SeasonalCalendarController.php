<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class SeasonalCalendarController extends Controller
{
    /**
     * Mindoro seasonal calendar data
     */
    private function getSeasonalData()
    {
        return [
            'seasons' => [
                'dry_season' => [
                    'months' => [1, 2, 3, 4, 5], // January - May
                    'name' => 'Dry Season (Tag-init)',
                    'characteristics' => [
                        'Low rainfall',
                        'Hot temperature (28-35°C)',
                        'Best for planting',
                        'Peak harvest season',
                        'Good road conditions',
                    ],
                    'best_for_planting' => ['Mangga', 'Saging', 'Pinya', 'Papaya'],
                    'peak_harvest' => ['Mangga', 'Niyog', 'Pinya'],
                ],
                'wet_season' => [
                    'months' => [6, 7, 8, 9, 10, 11], // June - November
                    'name' => 'Wet Season (Tag-ulan)',
                    'characteristics' => [
                        'High rainfall',
                        'Cooler temperature (24-30°C)',
                        'Typhoon risk (June-November)',
                        'Muddy roads possible',
                        'Some crops thrive',
                    ],
                    'best_for_planting' => ['Calamansi', 'Dalandan', 'Rambutan', 'Lanzones'],
                    'peak_harvest' => ['Calamansi', 'Rambutan', 'Lanzones', 'Avocado'],
                ],
                'transition' => [
                    'months' => [12], // December
                    'name' => 'Transition Month (Transition)',
                    'characteristics' => [
                        'Weather changes',
                        'Moderate rainfall',
                        'Temperature cooling down',
                        'Post-typhoon season',
                    ],
                    'best_for_planting' => ['All crops', 'Good planning month'],
                    'peak_harvest' => ['Dalandan', 'Saging'],
                ],
            ],
            'typhoon_season' => [
                'months' => [6, 7, 8, 9, 10, 11],
                'peak_months' => [8, 9, 10], // August - October
                'name' => 'Typhoon Season',
                'alerts' => [
                    'Monitor PAGASA weather updates',
                    'Secure crops before typhoon arrival',
                    'Delay harvest if typhoon approaching',
                    'Expect 1-2 week delays in harvest',
                    'Road access may be difficult after typhoon',
                ],
                'affected_crops' => [
                    'Saging' => 'High risk - tall plants, can be toppled',
                    'Papaya' => 'High risk - shallow roots',
                    'Rambutan' => 'Medium risk - fruit drop',
                    'Mangga' => 'Medium risk - fruit drop if bearing',
                    'Niyog' => 'Low risk - strong trunk',
                    'Calamansi' => 'Low risk - small tree',
                ],
            ],
            'crop_rotation_calendar' => [
                'Mangga' => [
                    'planting_months' => [11, 12, 1], // Nov-Jan
                    'harvest_months' => [3, 4, 5], // Mar-May
                    'off_season_harvest' => [6, 7, 8, 9, 10, 11, 12, 1, 2],
                    'rotation_cycle' => 'Annual cycle, can force off-season',
                ],
                'Saging' => [
                    'planting_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                    'harvest_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                    'rotation_cycle' => '9-12 months, continuous planting',
                ],
                'Calamansi' => [
                    'planting_months' => [5, 6, 7], // Start of wet season
                    'harvest_months' => [6, 7, 8, 9, 10, 11, 12], // Jun-Dec
                    'off_season_harvest' => [1, 2, 3, 4, 5],
                    'rotation_cycle' => 'Can harvest multiple times per year',
                ],
                'Niyog' => [
                    'planting_months' => [6, 7, 8], // Wet season
                    'harvest_months' => [3, 4, 5], // Dry season (buko)
                    'rotation_cycle' => '11-12 months, year-round for copra',
                ],
                'Dalandan' => [
                    'planting_months' => [5, 6, 7],
                    'harvest_months' => [11, 12, 1], // Christmas season
                    'off_season_harvest' => [2, 3, 4, 5, 6, 7, 8, 9, 10],
                    'rotation_cycle' => '6-7 months from flowering',
                ],
                'Rambutan' => [
                    'planting_months' => [3, 4, 5], // Dry season
                    'harvest_months' => [8, 9, 10], // Wet season
                    'off_season_harvest' => [11, 12, 1, 2, 3, 4, 5, 6, 7],
                    'rotation_cycle' => '4-5 months from flowering',
                ],
                'Lanzones' => [
                    'planting_months' => [4, 5, 6],
                    'harvest_months' => [9, 10, 11],
                    'off_season_harvest' => [12, 1, 2, 3, 4, 5, 6, 7, 8],
                    'rotation_cycle' => '4-5 months',
                ],
                'Pinya' => [
                    'planting_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                    'harvest_months' => [3, 4, 5, 12], // Peak: summer and Christmas
                    'rotation_cycle' => '15-18 months, force with ethephon',
                ],
                'Papaya' => [
                    'planting_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                    'harvest_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                    'rotation_cycle' => '9-11 months, continuous',
                ],
                'Avocado' => [
                    'planting_months' => [6, 7, 8],
                    'harvest_months' => [6, 7, 8, 9],
                    'off_season_harvest' => [10, 11, 12, 1, 2, 3, 4, 5],
                    'rotation_cycle' => '5-6 months from flowering',
                ],
            ],
        ];
    }

    /**
     * Get seasonal calendar overview
     */
    public function getCalendar()
    {
        $data = $this->getSeasonalData();
        $currentMonth = (int) date('n');
        $monthNames = $this->getMonthNames();

        // Determine current season
        $currentSeason = $this->getCurrentSeason($currentMonth);

        return response()->json([
            'current_month' => $monthNames[$currentMonth],
            'current_season' => $currentSeason,
            'is_typhoon_season' => in_array($currentMonth, $data['typhoon_season']['months']),
            'seasons' => $data['seasons'],
            'typhoon_season' => $data['typhoon_season'],
            'recommendations' => $this->getCurrentRecommendations($currentMonth, $data),
        ]);
    }

    /**
     * Get crop rotation calendar
     */
    public function getCropRotation(Request $request)
    {
        $validated = $request->validate([
            'crop_name' => 'nullable|string',
        ]);

        $data = $this->getSeasonalData();
        $monthNames = $this->getMonthNames();

        if (isset($validated['crop_name'])) {
            $cropName = $validated['crop_name'];
            if (!isset($data['crop_rotation_calendar'][$cropName])) {
                return response()->json(['error' => 'Crop not found'], 404);
            }

            $cropData = $data['crop_rotation_calendar'][$cropName];
            return response()->json([
                'crop' => $cropName,
                'planting_months' => array_map(fn($m) => $monthNames[$m], $cropData['planting_months']),
                'harvest_months' => array_map(fn($m) => $monthNames[$m], $cropData['harvest_months']),
                'off_season_harvest' => isset($cropData['off_season_harvest']) 
                    ? array_map(fn($m) => $monthNames[$m], $cropData['off_season_harvest']) 
                    : [],
                'rotation_cycle' => $cropData['rotation_cycle'],
            ]);
        }

        // Return all crops rotation calendar
        $calendar = [];
        foreach ($data['crop_rotation_calendar'] as $crop => $info) {
            $calendar[] = [
                'crop' => $crop,
                'planting_months' => array_map(fn($m) => $monthNames[$m], $info['planting_months']),
                'harvest_months' => array_map(fn($m) => $monthNames[$m], $info['harvest_months']),
                'rotation_cycle' => $info['rotation_cycle'],
            ];
        }

        return response()->json(['crops' => $calendar]);
    }

    /**
     * Get weather alerts
     */
    public function getWeatherAlerts()
    {
        $currentMonth = (int) date('n');
        $data = $this->getSeasonalData();
        
        $alerts = [];
        
        // Typhoon season alert
        if (in_array($currentMonth, $data['typhoon_season']['months'])) {
            $isPeak = in_array($currentMonth, $data['typhoon_season']['peak_months']);
            $alerts[] = [
                'type' => 'typhoon_warning',
                'severity' => $isPeak ? 'high' : 'medium',
                'title' => $isPeak ? '⚠️ PEAK TYPHOON SEASON' : '🌧️ Typhoon Season',
                'message' => 'Monitor PAGASA for weather updates. Expect possible delays in harvest and delivery.',
                'recommendations' => $data['typhoon_season']['alerts'],
                'affected_crops' => $data['typhoon_season']['affected_crops'],
            ];
        }

        // Dry season alert
        if (in_array($currentMonth, $data['seasons']['dry_season']['months'])) {
            $alerts[] = [
                'type' => 'dry_season',
                'severity' => 'low',
                'title' => '☀️ Dry Season',
                'message' => 'Peak planting and harvest season. Good road conditions.',
                'recommendations' => [
                    'Best time for planting',
                    'Monitor soil moisture',
                    'Increase irrigation frequency',
                    'Peak harvest months for Mangga, Niyog, Pinya',
                ],
            ];
        }

        // Wet season alert
        if (in_array($currentMonth, $data['seasons']['wet_season']['months'])) {
            $alerts[] = [
                'type' => 'wet_season',
                'severity' => 'medium',
                'title' => '🌧️ Wet Season',
                'message' => 'Rainy season. Some roads may be difficult to access.',
                'recommendations' => [
                    'Check road conditions before pickup',
                    'Expect possible delays',
                    'Peak harvest for Calamansi, Rambutan, Lanzones',
                    'Monitor for pest and disease',
                ],
            ];
        }

        return response()->json([
            'current_month' => $this->getMonthNames()[$currentMonth],
            'alerts' => $alerts,
            'total_alerts' => count($alerts),
        ]);
    }

    /**
     * Get planting recommendations for current month
     */
    public function getPlantingRecommendations()
    {
        $currentMonth = (int) date('n');
        $data = $this->getSeasonalData();
        $monthNames = $this->getMonthNames();

        $recommendations = [];

        foreach ($data['crop_rotation_calendar'] as $crop => $info) {
            if (in_array($currentMonth, $info['planting_months'])) {
                $recommendations[] = [
                    'crop' => $crop,
                    'action' => 'PLANT NOW',
                    'reason' => 'Ideal planting month',
                    'expected_harvest' => array_map(fn($m) => $monthNames[$m], $info['harvest_months']),
                ];
            }
        }

        return response()->json([
            'current_month' => $monthNames[$currentMonth],
            'recommended_crops' => $recommendations,
            'total_recommendations' => count($recommendations),
        ]);
    }

    /**
     * Helper: Get current season
     */
    private function getCurrentSeason($month)
    {
        $data = $this->getSeasonalData();
        
        foreach ($data['seasons'] as $key => $season) {
            if (in_array($month, $season['months'])) {
                return $season['name'];
            }
        }
        
        return 'Unknown';
    }

    /**
     * Helper: Get current recommendations
     */
    private function getCurrentRecommendations($month, $data)
    {
        $recommendations = [];
        
        // Season-specific recommendations
        foreach ($data['seasons'] as $season) {
            if (in_array($month, $season['months'])) {
                $recommendations[] = [
                    'type' => 'seasonal',
                    'message' => $season['name'] . ' - ' . implode(', ', $season['characteristics']),
                    'best_for_planting' => $season['best_for_planting'],
                    'peak_harvest' => $season['peak_harvest'],
                ];
            }
        }

        // Typhoon warning
        if (in_array($month, $data['typhoon_season']['months'])) {
            $recommendations[] = [
                'type' => 'weather_alert',
                'message' => 'Typhoon season - secure crops and monitor weather',
                'alerts' => $data['typhoon_season']['alerts'],
            ];
        }

        return $recommendations;
    }

    /**
     * Helper: Get month names
     */
    private function getMonthNames()
    {
        return [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];
    }
}
