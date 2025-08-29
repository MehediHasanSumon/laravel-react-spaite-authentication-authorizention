import { TrendLineChart } from '@/components/charts/trend-line-chart';
import { DashboardSkeleton } from '@/components/ui/dashboard-skeleton';
import { RefreshButton } from '@/components/ui/refresh-button';
import { StatsCard } from '@/components/ui/stats-card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { BarChart2, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface DashboardProps {
    stats: {
        totalSell: number;
        totalPurchase: number;
        sellTrend: number;
        purchaseTrend: number;
    };
    trendData: Array<{
        date: string; // Now expecting a properly formatted date string from the backend
        sell: number;
        purchase: number;
    }>;
}

export default function Dashboard(props: DashboardProps) {
    // Initialize state with data from props
    const [stats, setStats] = useState(props.stats);
    const [trendData, setTrendData] = useState(props.trendData || []);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDashboardData = useCallback(() => {
        try {
            setLoading(true);
            
            // Use Inertia router to reload the page
            router.visit(route('dashboard'), {
                preserveState: true,
                onSuccess: () => {
                    setLoading(false);
                    setRefreshing(false);
                },
                onError: (errors) => {
                    console.error('Error fetching dashboard data:', errors);
                    setLoading(false);
                    setRefreshing(false);
                }
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchDashboardData();
    };

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    useEffect(() => {
        setStats(props.stats);
        setTrendData(props.trendData || []);
    }, [props.stats, props.trendData]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6 overflow-x-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                        <p className="text-muted-foreground">
                            Overview of your filling station performance
                        </p>
                    </div>
                    <RefreshButton onRefresh={handleRefresh} isLoading={refreshing} />
                </div>

                {loading ? (
                    <DashboardSkeleton />
                ) : (
                    <>
                        {/* Stats Cards */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                            <StatsCard
                                title="Total Sales"
                                value={`${stats.totalSell.toLocaleString()} L`}
                                trend={{ value: stats.sellTrend, isPositive: stats.sellTrend >= 0 }}
                                icon={TrendingUp}
                                description="Total oil sold this month"
                            />
                            <StatsCard
                                title="Total Purchase"
                                value={`${stats.totalPurchase.toLocaleString()} L`}
                                trend={{ value: stats.purchaseTrend, isPositive: stats.purchaseTrend >= 0 }}
                                icon={BarChart2}
                                description="Total oil purchased this month"
                            />
                        </div>

                        {/* Charts Section */}
                        <div className="grid gap-4 md:grid-cols-1">
                            <div className="md:col-span-1">
                                <TrendLineChart
                                    data={trendData}
                                    title="Monthly Trend"
                                    description="Oil sales and purchases over the past 6 months"
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
