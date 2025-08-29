<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Fixed date range - first day of current month to today
        $fromDate = Carbon::now()->startOfMonth();
        $toDate = Carbon::now();
        
        // Fetch dashboard data
        $dashboardData = [
            'stats' => $this->getStats($fromDate, $toDate),
            'trendData' => $this->getTrendData($fromDate, $toDate),
        ];
        
        // Pass data to the dashboard view
        return Inertia::render('dashboard', $dashboardData);
    }
    
    private function getStats(Carbon $fromDate, Carbon $toDate)
    {
        // Set default values since models are removed
        $totalSell = 0;
        $totalPurchase = 0;
        
        // Calculate trends compared to previous period
        $previousFromDate = (clone $fromDate)->subMonth();
        $previousToDate = (clone $toDate)->subMonth();
        
        $previousSell = 0;
        $previousPurchase = 0;
        
        // Calculate trend percentages
        $sellTrend = $previousSell > 0 ? (($totalSell - $previousSell) / $previousSell) * 100 : 0;
        $purchaseTrend = $previousPurchase > 0 ? (($totalPurchase - $previousPurchase) / $previousPurchase) * 100 : 0;
        
        return [
            'totalSell' => $totalSell ?: 0,
            'totalPurchase' => $totalPurchase ?: 0,
            'sellTrend' => round($sellTrend, 2),
            'purchaseTrend' => round($purchaseTrend, 2),
        ];
    }
    
    private function getTrendData(Carbon $fromDate, Carbon $toDate)
    {
        // Return empty trend data since models are removed
        $trendData = [];
        
        // Generate sample data for the past 6 months
        for ($i = 5; $i >= 0; $i--) {
            $month = (clone $fromDate)->subMonths($i);
            $trendData[] = [
                'date' => $month->format('Y-m'),
                'sell' => 0,
                'purchase' => 0,
            ];
        }
        
        return $trendData;
    }
}