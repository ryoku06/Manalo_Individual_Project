# 🤖 AI Crop Planting Advisor - API Documentation

Nilagay ko ang AI recommendation system para sa planting schedule at market analysis.

## API Endpoints

### 1. Get All Supported Crops
```
GET /api/ai/crops
```

**Response:**
```json
{
  "crops": [
    {
      "name": "Mangga",
      "varieties": ["Carabao", "Indian Mango", "Piko"],
      "harvest_period": "4-5 months",
      "peak_season": "Mar, Apr, May",
      "off_season_premium": "50%"
    },
    ...
  ],
  "total": 10
}
```

---

### 2. Get Planting Recommendation
```
POST /api/ai/recommend
Content-Type: application/json

{
  "crop_name": "Mangga",
  "target_harvest_month": 12,  // Optional: 1-12 (January-December)
  "current_month": 7            // Optional: defaults to current month
}
```

#### Without target_harvest_month (Peak Season Recommendations):
```json
{
  "crop": "Mangga",
  "recommendation": {
    "summary": "Peak season para sa Mangga ay March, April, May",
    "off_season_premium": "50% higher price",
    "peak_season_recommendations": [
      {
        "target_harvest_month": "March",
        "recommended_planting_month": "November",
        "is_peak_season": true,
        "expected_price_premium": "100% (Peak Season)",
        "planting_window": "November"
      }
    ],
    "planting_tips": {
      "Flowering induction": "Apply KNO3 (Potassium Nitrate) 2-3 months before target harvest",
      "Stress method": "Withhold water for 1-2 months to induce flowering",
      "Pruning": "Prune 3-4 months before target flowering period"
    },
    "varieties": ["Carabao", "Indian Mango", "Piko"]
  }
}
```

#### With target_harvest_month (Specific Month Target):
```json
{
  "crop": "Mangga",
  "recommendation": {
    "target_harvest": {
      "month": "December",
      "is_peak_season": false,
      "expected_price": "50% premium (off-season)"
    },
    "planting_schedule": {
      "ideal_planting_month": "August",
      "planting_window_start": "July",
      "planting_window_end": "September",
      "estimated_days_to_harvest": "135 days (4.5 months)"
    },
    "timing_advice": "PLANT SOON! Magtanim within 1 month(s) para maabot ang target harvest.",
    "techniques_to_control_harvest": {
      "to_advance_harvest": {
        "Flowering induction": "Apply KNO3 (Potassium Nitrate) 2-3 months before target harvest",
        "Stress method": "Withhold water for 1-2 months to induce flowering",
        "Pruning": "Prune 3-4 months before target flowering period"
      },
      "to_delay_harvest": {
        "Extend watering": "Continue watering to delay flowering by 1-2 months",
        "Nitrogen application": "Apply high nitrogen fertilizer to promote vegetative growth",
        "Avoid stress": "Keep soil moist and avoid water stress"
      }
    },
    "action_plan": [
      {
        "month": "July",
        "action": "PREPARATION",
        "details": "Ihanda ang lupa, seedlings/suckers, at planting materials"
      },
      {
        "month": "August",
        "action": "PLANTING MONTH",
        "details": "Itanim ang Mangga"
      },
      {
        "month": "October",
        "action": "MAINTENANCE",
        "details": "Fertilization, pest control, pruning if needed"
      },
      {
        "month": "November",
        "action": "PRE-HARVEST",
        "details": "Monitor ripening, prepare containers/buyers"
      },
      {
        "month": "December",
        "action": "HARVEST & SELL",
        "details": "Target harvest month"
      }
    ]
  }
}
```

---

### 3. Get Market Price Analysis
```
POST /api/ai/market-analysis
Content-Type: application/json

{
  "crop_name": "Mangga"
}
```

**Response:**
```json
{
  "crop": "Mangga",
  "market_analysis": [
    {
      "month": "January",
      "month_number": 1,
      "season": "Off Season",
      "relative_price": "150%",
      "demand": "Low to Moderate",
      "recommendation": "Konti supply, mas mataas presyo. Best time to harvest for profit."
    },
    {
      "month": "March",
      "month_number": 3,
      "season": "Peak Season",
      "relative_price": "100%",
      "demand": "High",
      "recommendation": "Maraming supply, standard price. Siguraduhing mataas ang quality."
    },
    ...
  ],
  "strategy_tip": "Target off-season months para sa mas mataas na presyo. Use planting techniques to delay harvest."
}
```

---

## Supported Crops

1. **Mangga** ⭐⭐⭐
   - Peak: March-May
   - Off-season premium: 50%
   - Techniques: KNO3 application, water stress, pruning

2. **Saging** ⭐⭐⭐
   - Peak: Year-round (holidays)
   - Off-season premium: 20%
   - Techniques: Sucker management

3. **Calamansi** ⭐⭐⭐
   - Peak: June-December
   - Off-season premium: 30%
   - Techniques: Water management, pruning

4. **Niyog** ⭐⭐⭐
   - Peak: March-May (buko season)
   - Off-season premium: 10%

5. **Dalandan** ⭐⭐
   - Peak: November-January (Christmas)
   - Off-season premium: 40%
   - Techniques: Gibberellic acid, water stress

6. **Rambutan** ⭐⭐
   - Peak: August-October
   - Off-season premium: 60%
   - Techniques: Irrigation control, temperature management

7. **Lanzones** ⭐⭐
   - Peak: September-November
   - Off-season premium: 50%

8. **Pinya** ⭐⭐
   - Peak: March-May, December
   - Off-season premium: 30%
   - Techniques: Ethephon forcing (precise control)

9. **Papaya** ⭐
   - Peak: Year-round
   - Off-season premium: 0%
   - Note: Fast-growing, difficult to delay

10. **Avocado** ⭐
    - Peak: June-September
    - Off-season premium: 40%
    - Techniques: Water management, pruning

---

## How It Works

### AI Logic:
1. **Crop Database** - Contains growing periods, peak market months, and techniques for each crop
2. **Reverse Calculation** - From target harvest month, calculate ideal planting date
3. **Market Timing** - Analyze price premiums for off-season vs peak season
4. **Action Plan** - Generate step-by-step planting schedule
5. **Control Techniques** - Provide methods to advance or delay harvest

### Key Features:
- ✅ Automatic peak season recommendations
- ✅ Target specific harvest month
- ✅ Off-season profit analysis
- ✅ Delay/advance techniques
- ✅ Month-by-month action plan
- ✅ Market price comparison (12 months)

---

## Usage Examples

### Example 1: "Kailan dapat magtanim ng Mangga para makabenta ng mahal?"
```bash
POST /api/ai/recommend
{
  "crop_name": "Mangga"
}
```
Result: Shows peak season (Mar-May) and recommends planting Nov-Jan for summer harvest

---

### Example 2: "Gusto ko mag-harvest ng Rambutan sa December (off-season)"
```bash
POST /api/ai/recommend
{
  "crop_name": "Rambutan",
  "target_harvest_month": 12
}
```
Result: 
- Planting month: August
- Techniques to delay: Continue irrigation, shade netting
- Expected premium: 60% higher price

---

### Example 3: "Aling buwan pinakamataas presyo ng Dalandan?"
```bash
POST /api/ai/market-analysis
{
  "crop_name": "Dalandan"
}
```
Result: Shows Nov-Jan (Christmas season) = peak demand, other months = 40% premium

---

## Frontend Integration

Nilagay ko na rin ang React component: `CropAI.jsx`

### Features:
- 📅 Planting schedule calculator
- 💰 Market analysis (12-month view)
- 🌱 Planting tips & techniques
- ⏰ Action plan timeline
- 📊 Price comparison grid

### To use:
```jsx
import CropAI from './CropAI';

function App() {
  return <CropAI />;
}
```

---

## Tips para Maximize Profit:

1. **Target off-season months** - 30-60% higher prices
2. **Use delay techniques** - Water management, pruning
3. **Plan ahead** - Calculate planting date months in advance
4. **Stagger planting** - Continuous harvest throughout the year
5. **Quality over quantity** - Off-season buyers want premium quality

---

## Next Steps:

1. Test ang API endpoints (need mo i-fix PHP version issue)
2. Integrate sa existing app
3. Add real market price data (optional)
4. Connect to weather API for better recommendations
5. Add notifications for planting reminders

---

## Notes:

- Routes are **PUBLIC** (no auth needed) - anyone can use the AI advisor
- Data is based on typical Mindoro growing conditions
- Growing periods may vary based on variety and location
- Always consult with agricultural experts for specific situations

Tanong lang kung may gusto pang i-add or i-modify! 🚀
