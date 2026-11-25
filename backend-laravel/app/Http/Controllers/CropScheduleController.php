<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class CropScheduleController extends Controller
{
    /**
     * Crop data: growing periods, peak market months, and techniques
     */
    private function getCropData()
    {
        return [
            'Mangga' => [
                'varieties' => ['Carabao', 'Indian Mango', 'Piko'],
                'days_to_harvest' => [120, 150], // 4-5 months from flowering
                'peak_market_months' => [3, 4, 5], // March-May (summer)
                'off_season_premium' => 1.5, // 50% higher price off-season
                'planting_tips' => [
                    'Flowering induction' => 'Apply KNO3 (Potassium Nitrate) 2-3 months before target harvest',
                    'Stress method' => 'Withhold water for 1-2 months to induce flowering',
                    'Pruning' => 'Prune 3-4 months before target flowering period',
                ],
                'delay_techniques' => [
                    'Extend watering' => 'Continue watering to delay flowering by 1-2 months',
                    'Nitrogen application' => 'Apply high nitrogen fertilizer to promote vegetative growth',
                    'Avoid stress' => 'Keep soil moist and avoid water stress',
                ],
            ],
            'Saging' => [
                'varieties' => ['Lakatan', 'Latundan', 'Saba', 'Cardaba'],
                'days_to_harvest' => [270, 365], // 9-12 months
                'peak_market_months' => [1, 2, 6, 7, 12], // Year-round pero peak during holidays
                'off_season_premium' => 1.2,
                'planting_tips' => [
                    'Sucker selection' => 'Choose sword suckers for uniform maturity',
                    'Spacing' => '2x2 meters for optimal sunlight',
                    'Fertilization' => 'Apply complete fertilizer every 2 months',
                ],
                'delay_techniques' => [
                    'Sucker removal' => 'Remove early suckers to delay next cycle',
                    'Reduce fertilizer' => 'Limit nitrogen to slow growth',
                ],
            ],
            'Calamansi' => [
                'varieties' => ['Native', 'Improved'],
                'days_to_harvest' => [180, 240], // 6-8 months from flowering
                'peak_market_months' => [6, 7, 8, 9, 10, 11, 12], // Rainy season to Christmas
                'off_season_premium' => 1.3,
                'planting_tips' => [
                    'Irrigation' => 'Regular watering promotes continuous flowering',
                    'Pruning' => 'Light pruning after harvest encourages new flush',
                    'Fertilization' => 'Apply complete fertilizer quarterly',
                ],
                'delay_techniques' => [
                    'Withhold water' => 'Reduce watering for 1 month to delay flowering',
                    'Heavy pruning' => 'Prune heavily to reset flowering cycle',
                ],
            ],
            'Niyog' => [
                'varieties' => ['Tall', 'Dwarf', 'Hybrid'],
                'days_to_harvest' => [330, 365], // 11-12 months (buko), longer for copra
                'peak_market_months' => [3, 4, 5], // Summer (buko juice demand)
                'off_season_premium' => 1.1,
                'planting_tips' => [
                    'Nut selection' => 'Choose mature nuts (10-12 months old)',
                    'Spacing' => '9x9 meters triangular',
                    'Intercropping' => 'Plant with cacao or coffee while young',
                ],
                'delay_techniques' => [
                    'Harvest timing' => 'Extend harvest period by 1-2 months for copra quality',
                ],
            ],
            'Dalandan' => [
                'varieties' => ['Native', 'Valencia'],
                'days_to_harvest' => [180, 210], // 6-7 months from flowering
                'peak_market_months' => [11, 12, 1], // Christmas to New Year
                'off_season_premium' => 1.4,
                'planting_tips' => [
                    'Flowering control' => 'Apply gibberellic acid to synchronize flowering',
                    'Irrigation' => 'Deep watering weekly during dry season',
                    'Pest control' => 'Monitor for citrus psyllid (HLB vector)',
                ],
                'delay_techniques' => [
                    'Withhold water' => 'Stop irrigation for 1 month, then resume to delay flowering',
                    'Prune after flowering' => 'Remove early flowers to force later flush',
                ],
            ],
            'Rambutan' => [
                'varieties' => ['Binjai', 'Jitlee', 'Maharlika'],
                'days_to_harvest' => [120, 150], // 4-5 months from flowering
                'peak_market_months' => [8, 9, 10], // August-October
                'off_season_premium' => 1.6,
                'planting_tips' => [
                    'Flowering trigger' => 'Cool temperature + dry spell triggers flowering',
                    'Pollination' => 'Encourage bees with nearby flowering plants',
                    'Thinning' => 'Thin fruit clusters for larger fruit size',
                ],
                'delay_techniques' => [
                    'Continue irrigation' => 'Water regularly to prevent early flowering',
                    'Shade netting' => 'Reduce temperature stress to delay flowering',
                ],
            ],
            'Lanzones' => [
                'varieties' => ['Longkong', 'Native'],
                'days_to_harvest' => [120, 150], // 4-5 months
                'peak_market_months' => [9, 10, 11], // September-November
                'off_season_premium' => 1.5,
                'planting_tips' => [
                    'Seedling source' => 'Use grafted seedlings for earlier bearing',
                    'Spacing' => '8x8 meters',
                    'Soil requirement' => 'Deep, well-drained soil',
                ],
                'delay_techniques' => [
                    'Prune heavily' => 'Cut back branches to delay fruiting',
                ],
            ],
            'Pinya' => [
                'varieties' => ['Smooth Cayenne', 'Queen', 'Formosa'],
                'days_to_harvest' => [450, 540], // 15-18 months
                'peak_market_months' => [3, 4, 5, 12], // Summer and Christmas
                'off_season_premium' => 1.3,
                'planting_tips' => [
                    'Forcing' => 'Apply ethephon or calcium carbide to induce flowering',
                    'Sucker selection' => 'Use crown suckers for faster production',
                    'Mulching' => 'Black plastic mulch controls weeds and moisture',
                ],
                'delay_techniques' => [
                    'Delay forcing' => 'Postpone ethephon application to desired month',
                ],
            ],
            'Papaya' => [
                'varieties' => ['Solo', 'Red Lady', 'Sinta'],
                'days_to_harvest' => [270, 330], // 9-11 months
                'peak_market_months' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // Year-round
                'off_season_premium' => 1.0,
                'planting_tips' => [
                    'Spacing' => '2x2 meters',
                    'Sexing' => 'Remove male plants after flowering',
                    'Continuous planting' => 'Stagger planting every month for continuous harvest',
                ],
                'delay_techniques' => [
                    'Not recommended' => 'Fast-growing crop, difficult to delay',
                ],
            ],
            'Avocado' => [
                'varieties' => ['Hass', 'Fuerte', 'Native'],
                'days_to_harvest' => [150, 180], // 5-6 months from flowering
                'peak_market_months' => [6, 7, 8, 9], // Mid-year
                'off_season_premium' => 1.4,
                'planting_tips' => [
                    'Pollination' => 'Plant Type A and Type B varieties together',
                    'Drainage' => 'Requires excellent drainage',
                    'Mulching' => 'Keep roots cool with organic mulch',
                ],
                'delay_techniques' => [
                    'Withhold water' => 'Reduce irrigation during flower bud formation',
                    'Prune lightly' => 'Remove early flower buds',
                ],
            ],
        ];
    }

    /**
     * Get AI recommendation for optimal planting schedule
     */
    public function getRecommendation(Request $request)
    {
        $validated = $request->validate([
            'crop_name' => 'required|string',
            'target_harvest_month' => 'nullable|integer|min:1|max:12',
            'current_month' => 'nullable|integer|min:1|max:12',
        ]);

        $cropName = $validated['crop_name'];
        $targetMonth = $validated['target_harvest_month'] ?? null;
        $currentMonth = $validated['current_month'] ?? (int) date('n');

        $cropData = $this->getCropData();

        if (!isset($cropData[$cropName])) {
            return response()->json([
                'error' => 'Crop not found in database',
                'available_crops' => array_keys($cropData),
            ], 404);
        }

        $crop = $cropData[$cropName];

        // If no target month specified, recommend peak market months
        if (!$targetMonth) {
            return response()->json([
                'crop' => $cropName,
                'recommendation' => $this->generatePeakSeasonRecommendation($cropName, $crop, $currentMonth),
            ]);
        }

        // Calculate optimal planting date for target harvest month
        return response()->json([
            'crop' => $cropName,
            'recommendation' => $this->generateTargetMonthRecommendation($cropName, $crop, $targetMonth, $currentMonth),
        ]);
    }

    /**
     * Generate recommendation for peak market timing
     */
    private function generatePeakSeasonRecommendation($cropName, $crop, $currentMonth)
    {
        $peakMonths = $crop['peak_market_months'];
        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        $recommendations = [];

        foreach ($peakMonths as $peakMonth) {
            $avgDaysToHarvest = ($crop['days_to_harvest'][0] + $crop['days_to_harvest'][1]) / 2;
            $monthsToHarvest = round($avgDaysToHarvest / 30);

            $plantingMonth = $peakMonth - $monthsToHarvest;
            if ($plantingMonth <= 0) {
                $plantingMonth += 12;
            }

            $recommendations[] = [
                'target_harvest_month' => $monthNames[$peakMonth],
                'recommended_planting_month' => $monthNames[$plantingMonth],
                'is_peak_season' => true,
                'expected_price_premium' => '100% (Peak Season)',
                'planting_window' => $this->getPlantingWindow($plantingMonth),
            ];
        }

        return [
            'summary' => "Peak season para sa $cropName ay " . implode(', ', array_map(fn($m) => $monthNames[$m], $peakMonths)),
            'off_season_premium' => ($crop['off_season_premium'] * 100 - 100) . '% higher price',
            'peak_season_recommendations' => $recommendations,
            'planting_tips' => $crop['planting_tips'],
            'varieties' => $crop['varieties'],
        ];
    }

    /**
     * Generate recommendation for specific target harvest month
     */
    private function generateTargetMonthRecommendation($cropName, $crop, $targetMonth, $currentMonth)
    {
        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        $avgDaysToHarvest = ($crop['days_to_harvest'][0] + $crop['days_to_harvest'][1]) / 2;
        $minDays = $crop['days_to_harvest'][0];
        $maxDays = $crop['days_to_harvest'][1];

        $monthsToHarvest = round($avgDaysToHarvest / 30);

        // Calculate ideal planting month
        $plantingMonth = $targetMonth - $monthsToHarvest;
        if ($plantingMonth <= 0) {
            $plantingMonth += 12;
        }

        $isPeakSeason = in_array($targetMonth, $crop['peak_market_months']);

        // Calculate earliest and latest planting dates
        $earliestPlantingMonth = $targetMonth - ceil($maxDays / 30);
        $latestPlantingMonth = $targetMonth - floor($minDays / 30);

        if ($earliestPlantingMonth <= 0) $earliestPlantingMonth += 12;
        if ($latestPlantingMonth <= 0) $latestPlantingMonth += 12;

        // Determine if already late to plant
        $monthsFromNow = $plantingMonth - $currentMonth;
        if ($monthsFromNow < 0) $monthsFromNow += 12;

        $isAlreadyLate = $monthsFromNow > 6; // If planting month is more than 6 months away, suggest next year

        return [
            'target_harvest' => [
                'month' => $monthNames[$targetMonth],
                'is_peak_season' => $isPeakSeason,
                'expected_price' => $isPeakSeason ? 'Standard market price' : ($crop['off_season_premium'] * 100 - 100) . '% premium (off-season)',
            ],
            'planting_schedule' => [
                'ideal_planting_month' => $monthNames[$plantingMonth],
                'planting_window_start' => $monthNames[$earliestPlantingMonth],
                'planting_window_end' => $monthNames[$latestPlantingMonth],
                'estimated_days_to_harvest' => round($avgDaysToHarvest) . ' days (' . round($avgDaysToHarvest / 30, 1) . ' months)',
            ],
            'timing_advice' => $this->getTimingAdvice($currentMonth, $plantingMonth, $isAlreadyLate),
            'techniques_to_control_harvest' => [
                'to_advance_harvest' => $crop['planting_tips'] ?? [],
                'to_delay_harvest' => $crop['delay_techniques'] ?? [],
            ],
            'action_plan' => $this->generateActionPlan($cropName, $plantingMonth, $targetMonth, $currentMonth),
        ];
    }

    private function getTimingAdvice($currentMonth, $plantingMonth, $isAlreadyLate)
    {
        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        if ($currentMonth == $plantingMonth) {
            return "PLANT NOW! Ito na ang ideal na planting month para sa target harvest mo.";
        }

        $monthsUntilPlanting = $plantingMonth - $currentMonth;
        if ($monthsUntilPlanting < 0) $monthsUntilPlanting += 12;

        if ($monthsUntilPlanting <= 2) {
            return "PLANT SOON! Plant within $monthsUntilPlanting month(s) to meet the target harvest.";
        }

        if ($monthsUntilPlanting <= 6) {
            return "PREPARE NOW! Prepare the soil and seedlings. Plant in {$monthNames[$plantingMonth]}.";
        }

        return "PLAN AHEAD! Planting month ay {$monthNames[$plantingMonth]}. Consider planting for next cycle.";
    }

    private function generateActionPlan($cropName, $plantingMonth, $targetMonth, $currentMonth)
    {
        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        $plan = [];

        // Current month action
        if ($currentMonth == $plantingMonth) {
            $plan[] = [
                'month' => $monthNames[$currentMonth],
                'action' => 'PLANT NOW',
                'details' => 'Plant ' . $cropName . ' this month',
            ];
        } else {
            $plan[] = [
                'month' => $monthNames[$currentMonth],
                'action' => 'PREPARATION',
                'details' => 'Ihanda ang lupa, seedlings/suckers, at planting materials',
            ];
        }

        // Planting month
        if ($currentMonth != $plantingMonth) {
            $plan[] = [
                'month' => $monthNames[$plantingMonth],
                'action' => 'PLANTING MONTH',
                'details' => 'Itanim ang ' . $cropName,
            ];
        }

        // Mid-way care
        $midMonth = $plantingMonth + floor(($targetMonth - $plantingMonth) / 2);
        if ($midMonth > 12) $midMonth -= 12;

        $plan[] = [
            'month' => $monthNames[$midMonth],
            'action' => 'MAINTENANCE',
            'details' => 'Fertilization, pest control, pruning if needed',
        ];

        // Pre-harvest
        $preHarvestMonth = $targetMonth - 1;
        if ($preHarvestMonth <= 0) $preHarvestMonth += 12;

        $plan[] = [
            'month' => $monthNames[$preHarvestMonth],
            'action' => 'PRE-HARVEST',
            'details' => 'Monitor ripening, prepare containers/buyers',
        ];

        // Harvest month
        $plan[] = [
            'month' => $monthNames[$targetMonth],
            'action' => 'HARVEST & SELL',
            'details' => 'Target harvest month',
        ];

        return $plan;
    }

    /**
     * Estimate the harvest window for an established fruit tree and give a
     * conservative timing plan. This is rule-based guidance, not a chemical
     * prescription or a guarantee of harvest timing.
     */
    public function getFruitingAdvice(Request $request)
    {
        $validated = $request->validate([
            'crop_name' => 'required|string',
            'variety' => 'nullable|string',
            'target_harvest_month' => 'required|integer|min:1|max:12',
            'flowering_month' => 'nullable|integer|min:1|max:12',
            'goal' => 'required|string|in:align,advance,delay',
        ]);

        $cropData = $this->getCropData();
        $cropName = $validated['crop_name'];
        if (! isset($cropData[$cropName])) {
            return response()->json([
                'message' => 'The selected fruit tree was not found.',
                'available_crops' => array_keys($cropData),
            ], 404);
        }

        $months = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December',
        ];
        $crop = $cropData[$cropName];
        $variety = $validated['variety'] ?? null;
        if ($variety !== null && ! in_array($variety, $crop['varieties'], true)) {
            return response()->json(['message' => 'The selected variety does not match this fruit tree.'], 422);
        }
        $target = (int) $validated['target_harvest_month'];
        $flowering = isset($validated['flowering_month']) ? (int) $validated['flowering_month'] : null;
        $minMonths = max(1, (int) ceil($crop['days_to_harvest'][0] / 30));
        $maxMonths = max($minMonths, (int) ceil($crop['days_to_harvest'][1] / 30));

        $estimatedWindow = null;
        $targetAssessment = 'The target cannot be estimated yet because the flowering month is unknown. Record when flowering begins and ask your municipal agriculturist for crop-specific timing advice.';
        if ($flowering !== null) {
            $start = (($flowering + $minMonths - 1) % 12) + 1;
            $end = (($flowering + $maxMonths - 1) % 12) + 1;
            $estimatedWindow = [
                'start_month' => $months[$start],
                'end_month' => $months[$end],
                'duration' => $minMonths . '–' . $maxMonths . ' months from flowering',
            ];
            $distanceToStart = ($target - $start + 12) % 12;
            $distanceToEnd = ($end - $start + 12) % 12;
            $targetAssessment = $distanceToStart <= $distanceToEnd
                ? "The target of {$months[$target]} may fall within the usual harvest window, but timing varies with the variety, weather, and tree condition."
                : "The target of {$months[$target]} falls outside this estimate. Do not try to force a change with chemicals. Ask your municipal agriculturist whether the next flowering cycle can be adjusted.";
        }

        $goalAdvice = match ($validated['goal']) {
            'advance' => 'To target an earlier crop, plan the next flowering cycle after the current harvest. Follow pruning, nutrition, and irrigation guidance specific to the variety and tree age.',
            'delay' => 'To target a later crop, avoid pruning or stressing the tree while it is flowering or carrying fruit. Ask an agriculturist about adjusting the next flowering cycle; delaying fruit safely is not reliable once fruit has set.',
            default => 'Compare the natural harvest window with your sales month. Coordinate buyers and harvest plans around fruit maturity, not the calendar date alone.',
        };

        $treatmentCandidate = null;
        $treatmentRecommendation = 'No chemical treatment is recommended by this advisor. Use crop-specific cultural guidance and consult your municipal agriculturist before applying a growth regulator.';

        if ($validated['goal'] === 'delay' && $cropName === 'Mangga') {
            $treatmentRecommendation = 'Potential active ingredient to discuss with your municipal agriculturist: gibberellic acid (GA₃). Some mango studies report delayed flowering after pre-flowering GA₃ treatment, but results depend on cultivar, timing, and climate. The FPA register lists a GA₃ plant growth regulator for all crops; that listing alone does not confirm that its label authorizes delaying mango flowering.';
            $treatmentCandidate = [
                'active_ingredient' => 'Gibberellic acid (GA₃)',
                'product_note' => 'The FPA active-products list dated October 30, 2026 includes Lichem GA 10 Tb (10% GA₃), listed for all crops. This listing does not confirm that the package label authorizes delaying mango flowering. Ask an agriculturist to verify the current registration and exact label before use.',
                'best_use' => 'Research examined treatment before flower-bud development. Treat this only as a timing concept to discuss locally; do not copy rates from studies conducted with other cultivars or climates. Do not apply once flowering or fruit set has started unless the exact product label and a qualified local adviser support that use.',
                'warnings' => [
                    'GA₃ can suppress or shift flowering; the tree may produce fewer flowers or a different crop than expected.',
                    'Results vary with cultivar, tree condition, weather, and application timing. A delayed harvest is not guaranteed.',
                    'Do not use paclobutrazol for this delay goal based on this advisor: DA BAFS mango guidance describes it as preparing trees for earlier flowering.',
                ],
            ];
        } elseif ($validated['goal'] === 'delay') {
            $treatmentRecommendation = "No crop-specific, FPA-label-confirmed treatment for delaying {$cropName} fruiting is verified in this advisor. Ask your municipal agriculturist to check the exact crop and intended use against the product label before applying any growth regulator.";
        }

        return response()->json([
            'crop' => $cropName,
            'variety' => $variety,
            'target_month' => $months[$target],
            'goal' => $validated['goal'],
            'estimated_harvest_window' => $estimatedWindow,
            'target_assessment' => $targetAssessment,
            'advice' => $goalAdvice,
            'treatment_recommendation' => $treatmentRecommendation,
            'treatment_candidate' => $treatmentCandidate,
            'action_steps' => [
                'Record the variety, tree age, and date flowering begins. These details help improve the estimate.',
                'Monitor fruit growth and maturity regularly. Weather and tree health can shift the harvest window.',
                'Before using a growth regulator or other agricultural chemical, consult your municipal agriculturist. Use only a product registered for that crop and purpose, exactly as directed on its label.',
                'Do not mix products or increase the dose. Follow the label’s pre-harvest interval before picking or selling fruit.',
            ],
            'chemical_guidance' => 'No product or dose is prescribed here. That requires the exact variety and tree condition, plus a product registered for the crop and intended use.',
            'sources' => [
                ['title' => 'DA BAFS: Philippine National Standard for Mango Good Agricultural Practices', 'url' => 'https://bafs.da.gov.ph/wp-content/uploads/2025/05/2025_EM-GAP-Mango_compressed.pdf'],
                ['title' => 'Fertilizer and Pesticide Authority: Current Registered Products', 'url' => 'https://fpa.da.gov.ph/resources/reports/registered-products/'],
                ['title' => 'Queensland DPI study: Gibberellin treatment and mango flowering', 'url' => 'https://era.dpi.qld.gov.au/id/eprint/12702/'],
                ['title' => 'Acta Horticulturae study: GA₃ and delayed Ataulfo mango flowering', 'url' => 'https://doi.org/10.17660/ActaHortic.2009.820.50'],
            ],
        ]);
    }

    private function getPlantingWindow($month)
    {
        $startMonth = $month;
        $endMonth = $month;

        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        return $monthNames[$startMonth];
    }

    /**
     * Get list of all supported crops with their info
     */
    public function getCrops()
    {
        $cropData = $this->getCropData();
        $monthNames = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'May', 6 => 'Jun', 7 => 'Jul', 8 => 'Aug',
            9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec'
        ];

        $crops = [];
        foreach ($cropData as $name => $data) {
            $peakMonthNames = array_map(fn($m) => $monthNames[$m], $data['peak_market_months']);
            
            $crops[] = [
                'name' => $name,
                'varieties' => $data['varieties'],
                'harvest_period' => round($data['days_to_harvest'][0] / 30) . '-' . round($data['days_to_harvest'][1] / 30) . ' months',
                'peak_season' => implode(', ', $peakMonthNames),
                'off_season_premium' => ($data['off_season_premium'] * 100 - 100) . '%',
            ];
        }

        return response()->json([
            'crops' => $crops,
            'total' => count($crops),
        ]);
    }

    /**
     * Get market price analysis across months
     */
    public function getMarketAnalysis(Request $request)
    {
        $validated = $request->validate([
            'crop_name' => 'required|string',
        ]);

        $cropName = $validated['crop_name'];
        $cropData = $this->getCropData();

        if (!isset($cropData[$cropName])) {
            return response()->json(['error' => 'Crop not found'], 404);
        }

        $crop = $cropData[$cropName];
        $monthNames = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December'
        ];

        $analysis = [];
        for ($month = 1; $month <= 12; $month++) {
            $isPeak = in_array($month, $crop['peak_market_months']);
            $analysis[] = [
                'month' => $monthNames[$month],
                'month_number' => $month,
                'season' => $isPeak ? 'Peak Season' : 'Off Season',
                'relative_price' => $isPeak ? '100%' : ($crop['off_season_premium'] * 100) . '%',
                'demand' => $isPeak ? 'High' : 'Low to Moderate',
                'recommendation' => $isPeak 
                    ? 'Supply is higher and prices are standard. Maintain high fruit quality.'
                    : 'Supply may be lower and prices may be higher. Confirm current local prices before harvest.',
            ];
        }

        return response()->json([
            'crop' => $cropName,
            'market_analysis' => $analysis,
            'strategy_tip' => 'Consider off-season sales, but check current local prices and plan harvest timing around crop maturity.',
        ]);
    }
}
