<?php

use App\Http\Controllers\Api\AdminProjectController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ExperienceController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SkillController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Middleware\EnsureAdminWriteAccess;
use App\Http\Middleware\EnsureDemoAccountEnabled;
use Illuminate\Support\Facades\Route;

// Latihan 5a: Public Portfolio REST API
Route::prefix('portfolio')->group(function () {
    Route::get('/profile', [PortfolioController::class, 'profile']);
    Route::get('/skills', [PortfolioController::class, 'skills']);
    Route::get('/projects', [PortfolioController::class, 'projects']);
    Route::get('/projects/{slug}', [PortfolioController::class, 'projectDetail']);
    Route::get('/experiences', [PortfolioController::class, 'experiences']);
    Route::get('/certificates', [PortfolioController::class, 'certificates']);
    // Latihan 5b: Pesan kontak publik, maksimal 5 request per menit per IP
    Route::post('/messages', [PortfolioController::class, 'storeMessage'])
        ->middleware('throttle:5,1');
});

Route::get('/profile', [ProfileController::class, 'show']);
Route::get('/projects', [ProjectController::class, 'index']);
Route::get('/projects/{slug}', [ProjectController::class, 'show']);
Route::get('/skills', [SkillController::class, 'index']);
Route::get('/experiences', [ExperienceController::class, 'index']);
Route::get('/certificates', [CertificateController::class, 'index']);
Route::get('/stats', StatsController::class);

Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:contact');

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware([
    'auth:sanctum',
    EnsureDemoAccountEnabled::class,
])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::patch('/profile', [ProfileController::class, 'update'])
        ->middleware(EnsureAdminWriteAccess::class);

    Route::prefix('admin')->group(function () {
        // Publicly visible projects, available to authenticated demo users.
        Route::get('/projects', [AdminProjectController::class, 'index']);

        // Trashed projects are restricted to the real admin.
        Route::get('/projects/trashed', [AdminProjectController::class, 'trashed'])
            ->middleware(EnsureAdminWriteAccess::class);

        // Project modifications: real admin only.
        Route::middleware(EnsureAdminWriteAccess::class)->group(function () {
            Route::post('/projects', [AdminProjectController::class, 'store']);
            Route::put('/projects/{id}', [AdminProjectController::class, 'update']);
            Route::delete('/projects/{id}', [AdminProjectController::class, 'destroy']);
            Route::post('/projects/{id}/restore', [AdminProjectController::class, 'restore']);
        });

        // Private messages: real admin only.
        Route::middleware(EnsureAdminWriteAccess::class)->group(function () {
            Route::get('/messages', [ContactController::class, 'index']);
            Route::patch('/messages/{message}/read', [ContactController::class, 'markAsRead']);
        });
    });
});
