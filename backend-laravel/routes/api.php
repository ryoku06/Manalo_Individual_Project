
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CropController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\FarmController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\CropScheduleController;
use App\Http\Controllers\SeasonalCalendarController;
use App\Http\Controllers\AdminContactMessageController;
use App\Http\Controllers\AdminWorkspaceController;
use App\Models\Crop;
use App\Services\MindoroLocationService;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:8,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:8,1');

// PUBLIC ENDPOINTS - No authentication required
// Everyone can view crops, seasonal calendar, and AI recommendations
Route::get('/crops', [CropController::class, 'index']); // Public access to view crops
Route::get('/farms', [FarmController::class, 'index']); // Public access to view farms
Route::post('/contact-admin', [AdminContactMessageController::class, 'store'])->middleware('throttle:5,1');
Route::get('/public/available-crops', [ReservationController::class, 'availableCrops']);
Route::get('/public/reservations/{confirmationCode}', [ReservationController::class, 'trackPublic'])->middleware('throttle:12,1');
Route::post('/public/reservations', [ReservationController::class, 'storePublic'])->middleware('throttle:5,1');

// Public AI Recommendation endpoints (no auth needed)
Route::get('/ai/crops', [CropScheduleController::class, 'getCrops']);
Route::post('/ai/fruiting-advice', [CropScheduleController::class, 'getFruitingAdvice']);

// Public Seasonal Calendar endpoints
Route::get('/seasonal/calendar', [SeasonalCalendarController::class, 'getCalendar']);
Route::get('/seasonal/crop-rotation', [SeasonalCalendarController::class, 'getCropRotation']);
Route::get('/seasonal/weather-alerts', [SeasonalCalendarController::class, 'getWeatherAlerts']);
Route::get('/seasonal/planting-recommendations', [SeasonalCalendarController::class, 'getPlantingRecommendations']);

// Public Mindoro location data
Route::get('/mindoro/municipalities', function () {
    return response()->json(MindoroLocationService::getMunicipalities());
});
Route::get('/mindoro/locations', function () {
    return response()->json(MindoroLocationService::getLocations());
});
Route::get('/mindoro/contact-methods', function () {
    return response()->json(MindoroLocationService::getContactMethods());
});
Route::get('/mindoro/local-units', function () {
    return response()->json(MindoroLocationService::getLocalUnits());
});
Route::get('/mindoro/vehicle-types', function () {
    return response()->json(MindoroLocationService::getVehicleTypes());
});
Route::get('/mindoro/pickup-time-slots', function () {
    return response()->json(MindoroLocationService::getPickupTimeSlots());
});
Route::get('/mindoro/payment-methods', function () {
    return response()->json(MindoroLocationService::getPaymentMethods());
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        // Everyone has same access - no role field
        return $request->user()->only(['id', 'name', 'email']);
    });
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware(\App\Http\Middleware\EnsureAdministrator::class)->prefix('admin')->group(function () {
        Route::get('/overview', [AdminWorkspaceController::class, 'overview']);
        Route::get('/farms', [AdminWorkspaceController::class, 'farms']);
        Route::post('/farms', [FarmController::class, 'storeAdmin']);
        Route::put('/farms/{id}', [FarmController::class, 'update']);
        Route::delete('/farms/{id}', [FarmController::class, 'destroy']);
        Route::get('/crops', [AdminWorkspaceController::class, 'crops']);
        Route::post('/crops', [CropController::class, 'store']);
        Route::put('/crops/{id}', [CropController::class, 'update']);
        Route::get('/reservations', [AdminWorkspaceController::class, 'reservations']);
        Route::patch('/reservations/{id}', [ReservationController::class, 'update']);
        Route::get('/contact-messages', [AdminWorkspaceController::class, 'messages']);
        Route::patch('/contact-messages/{contactMessage}', [AdminWorkspaceController::class, 'updateMessage']);
    });

    Route::get('/reservation-crops', function () {
        return Crop::query()->select('id', 'crop_name', 'crop_variety', 'status')->orderBy('crop_name')->get();
    });

    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::put('/reservations/{id}', [ReservationController::class, 'update']);
    Route::get('/reservation-notifications', [ReservationController::class, 'notifications']);
    Route::post('/reservation-notifications/read', [ReservationController::class, 'markNotificationsRead']);
    Route::get('/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);
    Route::get('/message-buyers', [MessageController::class, 'buyers']);

    // Signed-in members may view a farm record; only admins can change farm listings.
    Route::get('/farms/{id}', [FarmController::class, 'show']);

});

