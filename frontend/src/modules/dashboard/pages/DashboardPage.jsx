import { useEffect, useState } from 'react';
import dashboardService from '../services/dashboardService';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import StatCard from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import RecentTransactions from '../components/RecentTransactions';

const DashboardPage = () => {
    const [summary, setSummary] = useState(null);
    const [recentTxs, setRecentTxs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryData, txData] = await Promise.all([
                    dashboardService.getSummary(),
                    dashboardService.getRecent()
                ]);
                setSummary(summaryData);
                // Take only last 5 transactions
                const txs = Array.isArray(txData.transactions) ? txData.transactions : [];
                setRecentTxs(txs.slice(0, 5));
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) return <div>Loading dashboard...</div>;

    // Fallback if data is empty
    const { incomeTotal = 0, expenseTotal = 0, savings = 0, byCategory = {} } = summary || {};

    // Map backend fields to UI names
    const totalIncome = incomeTotal;
    const totalExpense = expenseTotal;
    // User requested balance not to be negative.
    const balance = Math.max(0, savings);

    // Prepare chart data
    const chartData = Object.keys(byCategory).map(catName => ({
        name: catName,
        value: byCategory[catName]
    }));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
                <button
                    onClick={() => window.location.reload()}
                    className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                    Refresh Data
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Balance"
                    amount={balance}
                    icon={DollarSign}
                    color="bg-blue-500"
                />
                {!isLoading && (
                    <>
                        <StatCard
                            title="Total Income"
                            amount={totalIncome}
                            icon={TrendingUp}
                            color="bg-green-500"
                        />
                        <StatCard
                            title="Total Expenses"
                            amount={totalExpense}
                            icon={TrendingDown}
                            color="bg-red-500"
                        />
                    </>
                )}
            </div>

            {/* Charts & Recent Txs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expenses Chart */}
                <div className="bg-white p-6 rounded-lg shadow border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Expenses by Category</h3>
                    <div className="h-64 w-full">
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip formatter={(value) => `$${value}`} />
                                    <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                No expense data available to display
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Transactions */}
                <RecentTransactions transactions={recentTxs} />
            </div>
        </div>
    );
};

export default DashboardPage;
