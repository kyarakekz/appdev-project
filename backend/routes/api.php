<?php

use App\Http\Controllers\Api\AboutPageController;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\BorrowerController;
use App\Http\Controllers\Api\BorrowingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\TouristController;
use App\Http\Controllers\Api\TouristSpotController;
use App\Http\Controllers\Api\TouristVisitController;
use App\Http\Controllers\Api\TransactionArchiveController;
use App\Http\Controllers\Api\TransactionCommentController;
use App\Http\Controllers\Api\UserManagementController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/public-summary', [DashboardController::class, 'publicSummary']);
Route::get('/about', [AboutPageController::class, 'show']);
Route::post('/inquiries', [InquiryController::class, 'store']);

/*
|--------------------------------------------------------------------------
| Public announcements
|--------------------------------------------------------------------------
*/
Route::get('/announcements', [AnnouncementController::class, 'index']);

Route::get('/items', [ItemController::class, 'index']);
Route::get('/items/{item}', [ItemController::class, 'show'])
    ->whereNumber('item');

Route::get('/tourist-spots', [TouristSpotController::class, 'index']);
Route::get('/tourist-spots/{touristSpot}', [TouristSpotController::class, 'show'])
    ->whereNumber('touristSpot');

Route::post('/borrowings', [BorrowingController::class, 'store']);
Route::post('/visits', [TouristVisitController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

/*
|--------------------------------------------------------------------------
| Admin-only routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/users', [UserManagementController::class, 'index']);
    Route::patch('/users/{user}/role', [UserManagementController::class, 'updateRole']);

    Route::get('/admin/announcements', [AnnouncementController::class, 'manage']);
    Route::get('/admin/announcements/archived', [AnnouncementController::class, 'archived']);
    Route::post('/admin/announcements', [AnnouncementController::class, 'store']);
    Route::patch(
        '/admin/announcements/{announcement}',
        [AnnouncementController::class, 'update']
    );
    Route::patch(
        '/admin/announcements/{announcement}/archive',
        [AnnouncementController::class, 'archive']
    );
    Route::patch(
        '/admin/announcements/{announcement}/restore',
        [AnnouncementController::class, 'restore']
    );
});

Route::middleware([
    'auth:sanctum',
    'role:admin,editor,viewer,commenter',
])->group(function () {
    Route::get('/borrowings', [BorrowingController::class, 'index']);
    Route::get('/reports/borrowings', [ReportController::class, 'borrowings']);
    Route::get('/reports/overdue', [ReportController::class, 'overdue']);
    Route::get('/reports/repeat-tourists', [ReportController::class, 'repeatTourists']);
    Route::get('/reports/history', [ReportController::class, 'history']);

    Route::get('/tourists', [TouristController::class, 'index']);
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/borrowers', [BorrowerController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:admin,editor'])->group(function () {
    Route::patch('/admin/about', [AboutPageController::class, 'update']);

    Route::get('/admin/inquiries', [InquiryController::class, 'index']);
    Route::get('/admin/inquiries/archived', [InquiryController::class, 'archived']);
    Route::patch(
        '/admin/inquiries/{inquiry}/status',
        [InquiryController::class, 'updateStatus']
    )->whereNumber('inquiry');
    Route::patch(
        '/admin/inquiries/{inquiry}/archive',
        [InquiryController::class, 'archive']
    )->whereNumber('inquiry');
    Route::patch(
        '/admin/inquiries/{inquiry}/restore',
        [InquiryController::class, 'restore']
    )->whereNumber('inquiry');

    Route::get('/borrowers/archived', [BorrowerController::class, 'archived']);
    Route::patch('/borrowers/{borrower}/archive', [BorrowerController::class, 'archive']);
    Route::patch('/borrowers/{borrower}/restore', [BorrowerController::class, 'restore']);

    Route::get('/tourists/archived', [TouristController::class, 'archived']);
    Route::patch('/tourists/{tourist}/archive', [TouristController::class, 'archive']);
    Route::patch('/tourists/{tourist}/restore', [TouristController::class, 'restore']);

    Route::post(
        '/tourist-spots/{touristSpot}/image',
        [TouristSpotController::class, 'uploadImage']
    )->whereNumber('touristSpot');

    Route::patch('/borrowings/{transaction}/reject', [BorrowingController::class, 'reject']);
    Route::patch('/borrowings/{transaction}/approve', [BorrowingController::class, 'approve']);
    Route::patch('/borrowings/{transaction}/return', [BorrowingController::class, 'markReturned']);

    Route::get('/items/archived', [ItemController::class, 'archived']);
    Route::post('/items', [ItemController::class, 'store']);
    Route::patch('/items/{item}', [ItemController::class, 'update']);
    Route::patch('/items/{item}/archive', [ItemController::class, 'archive']);
    Route::patch('/items/{item}/restore', [ItemController::class, 'restore']);

    Route::get('/transactions/archived', [TransactionArchiveController::class, 'index']);
    Route::patch(
        '/transactions/{transaction}/archive',
        [TransactionArchiveController::class, 'archive']
    )->whereNumber('transaction');
    Route::patch(
        '/transactions/{transaction}/restore',
        [TransactionArchiveController::class, 'restore']
    )->whereNumber('transaction');

    Route::get('/tourist-spots/archived', [TouristSpotController::class, 'archived']);
    Route::post('/tourist-spots', [TouristSpotController::class, 'store']);
    Route::patch('/tourist-spots/{touristSpot}', [TouristSpotController::class, 'update'])
        ->whereNumber('touristSpot');
    Route::patch(
        '/tourist-spots/{touristSpot}/archive',
        [TouristSpotController::class, 'archive']
    )->whereNumber('touristSpot');
    Route::patch(
        '/tourist-spots/{touristSpot}/restore',
        [TouristSpotController::class, 'restore']
    )->whereNumber('touristSpot');

    Route::patch('/visits/{transaction}/depart', [TouristVisitController::class, 'depart']);
});

Route::middleware(['auth:sanctum', 'role:admin,editor,commenter'])
    ->patch('/transactions/{transaction}/remarks', [
        TransactionCommentController::class,
        'updateRemarks',
    ])
    ->whereNumber('transaction');
