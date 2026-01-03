import { useEffect, useState } from 'react';
import budgetService from '../services/budgetService';
import categoryService from '../../categories/services/categoryService';
import dashboardService from '../../dashboard/services/dashboardService';
import { Plus, X, Save, DollarSign, AlertTriangle } from 'lucide-react';

const BudgetsPage = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [spending, setSpending] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    const [newBudget, setNewBudget] = useState({
        categoryId: '',
        amount: '',
        month: new Date().getMonth() + 1, // Current month (1-12)
        year: new Date().getFullYear()
    });

    const fetchData = async () => {
        try {
            const [budgetData, catData, summaryData] = await Promise.all([
                budgetService.getBudgets(),
                categoryService.getCategories(),
                dashboardService.getSummary()
            ]);
            setBudgets(Array.isArray(budgetData) ? budgetData : (budgetData.budgets || []));
            setCategories(Array.isArray(catData) ? catData : (catData.categories || []));
            setSpending(summaryData.byCategory || {});
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            if (!newBudget.categoryId) {
                alert('Please select a category');
                return;
            }
            const res = await budgetService.createBudget(newBudget);

            // Enrich with category for display
            const addedBudget = res.budget;
            const cat = categories.find(c => c._id === addedBudget.categoryId);
            if (cat) addedBudget.category = cat;

            setBudgets([...budgets, addedBudget]);
            setIsAdding(false);
            setNewBudget({
                categoryId: '',
                amount: '',
                month: new Date().getMonth() + 1,
                year: new Date().getFullYear()
            });
        } catch (e) {
            console.error(e);
            alert(e.response?.data?.message || 'Failed to set budget');
        }
    };

    // Helper to get month name
    const getMonthName = (m) => new Date(0, m - 1).toLocaleString('default', { month: 'long' });

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Budgets</h2>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
                >
                    {isAdding ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Set Budget</>}
                </button>
            </div>

            {isAdding && (
                <div className="bg-white p-6 rounded-lg shadow border border-indigo-100 mb-6">
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                        {/* Form contents same as before */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                value={newBudget.categoryId}
                                onChange={(e) => setNewBudget({ ...newBudget, categoryId: e.target.value })}
                                required
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                <option value="">Select Expense Category</option>
                                {categories
                                    .filter(c => c.type === 'expense')
                                    .map(c => (
                                        <option key={c._id} value={c._id}>{c.name}</option>
                                    ))
                                }
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Limit Amount</label>
                            <input
                                type="number"
                                required
                                value={newBudget.amount}
                                onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="e.g. 500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                            <select
                                value={newBudget.month}
                                onChange={(e) => setNewBudget({ ...newBudget, month: parseInt(e.target.value) })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                    <option key={m} value={m}>{getMonthName(m)}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <button
                                type="submit"
                                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center justify-center gap-2 h-[38px]"
                            >
                                <Save size={18} /> Save Budget
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {budgets.map((budget) => {
                    const spent = spending[budget.category?.name] || 0;
                    const percentage = Math.min((spent / budget.amount) * 100, 100);
                    const isOverBudget = spent > budget.amount;
                    const barColor = isOverBudget ? 'bg-red-600' : percentage > 85 ? 'bg-yellow-500' : 'bg-green-500';

                    return (
                        <div key={budget._id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg text-gray-900">{budget.category?.name || 'General'}</h3>
                                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                        {getMonthName(budget.month)} {budget.year}
                                    </span>
                                </div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-sm text-gray-500">Spent: ${spent.toFixed(2)}</span>
                                    <span className="text-sm font-medium text-gray-900">Limit: ${budget.amount}</span>
                                </div>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                                <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
                            </div>

                            {isOverBudget && (
                                <div className="flex items-center text-red-600 text-xs font-semibold mt-1">
                                    <AlertTriangle size={14} className="mr-1" />
                                    Over Budget by ${(spent - budget.amount).toFixed(2)}
                                </div>
                            )}
                        </div>
                    );
                })}
                {budgets.length === 0 && !isAdding && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        <div className="bg-gray-100 p-4 rounded-full inline-block mb-3">
                            <DollarSign className="h-6 w-6 text-gray-400" />
                        </div>
                        <p>No budgets set. Click "Set Budget" to track your spending.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BudgetsPage;
