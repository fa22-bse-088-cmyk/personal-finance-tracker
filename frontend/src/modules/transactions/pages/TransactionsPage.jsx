import { useEffect, useState } from 'react';
import transactionService from '../services/transactionService';
import categoryService from '../../categories/services/categoryService';
import TransactionsTable from '../components/TransactionsTable';
import { Plus, X, Save, Download } from 'lucide-react';

const TransactionsPage = () => {
    // ... (state declarations)
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [error, setError] = useState(null);

    const [newTransaction, setNewTransaction] = useState({
        description: '',
        amount: '',
        type: 'expense',
        categoryId: '',
        date: new Date().toISOString().split('T')[0]
    });

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');

    const filteredTransactions = transactions.filter(tx => {
        const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory ? tx.categoryId === filterCategory || tx.category?._id === filterCategory : true;
        const txDate = new Date(tx.date);
        const matchesFrom = filterDateFrom ? txDate >= new Date(filterDateFrom) : true;
        const matchesTo = filterDateTo ? txDate <= new Date(filterDateTo) : true;
        return matchesSearch && matchesCategory && matchesFrom && matchesTo;
    });

    const fetchData = async () => {
        try {
            const [txData, catData] = await Promise.all([
                transactionService.getTransactions(),
                categoryService.getCategories()
            ]);

            setTransactions(Array.isArray(txData.transactions) ? txData.transactions : []);
            setCategories(Array.isArray(catData.categories) ? catData.categories : []);
        } catch (err) {
            setError('Failed to load data');
            console.error(err);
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
            if (!newTransaction.categoryId) {
                alert('Please select a category');
                return;
            }

            const res = await transactionService.createTransaction(newTransaction);
            // res.transaction is the new tx
            const addedTx = res.transaction;

            // We need to enrich it with category name for UI if backend doesn't populate it immediately
            // But backend `createTransaction` likely doesn't populate.
            // However, `getTransactions` usually populates.
            // Let's manually find category to make UI optimistic update look good
            const cat = categories.find(c => c._id === addedTx.categoryId);
            if (cat) addedTx.category = cat;

            setTransactions([addedTx, ...transactions]);
            setIsAdding(false);
            setNewTransaction({
                description: '',
                amount: '',
                type: 'expense',
                categoryId: '',
                date: new Date().toISOString().split('T')[0]
            });
        } catch (err) {
            console.error(err);
            alert('Failed to add transaction');
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure?')) {
            try {
                await transactionService.deleteTransaction(id);
                setTransactions(transactions.filter((t) => t._id !== id));
            } catch (err) {
                alert('Failed to delete transaction');
            }
        }
    };

    const handleEdit = (transaction) => {
        alert(`Edit ${transaction.description} (Not implemented yet)`);
        // Future: Pre-fill form and set editing ID similar to CategoriesPage
    };

    const downloadCSV = () => {
        if (filteredTransactions.length === 0) {
            alert('No transactions to export');
            return;
        }

        const headers = ['Date', 'Description', 'Type', 'Category', 'Amount'];
        const rows = filteredTransactions.map(tx => [
            new Date(tx.date).toLocaleDateString(),
            `"${tx.description.replace(/"/g, '""')}"`, // Escape quotes
            tx.type,
            `"${tx.category?.name || 'Uncategorized'}"`,
            tx.amount
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `transactions_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
                <div className="flex gap-2">
                    <button
                        onClick={downloadCSV}
                        className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2"
                    >
                        <Download size={18} /> Export CSV
                    </button>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
                    >
                        {isAdding ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Add Transaction</>}
                    </button>
                </div>
            </div>

            {isAdding && (
                <div className="bg-white p-6 rounded-lg shadow border border-indigo-100 mb-6">
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <input
                                type="text"
                                value={newTransaction.description}
                                onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="e.g. Lunch at McD"
                            />
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                            <input
                                type="number"
                                required
                                value={newTransaction.amount}
                                onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="0.00"
                            />
                        </div>

                        {/* Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                                value={newTransaction.type}
                                onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                value={newTransaction.categoryId}
                                onChange={(e) => setNewTransaction({ ...newTransaction, categoryId: e.target.value })}
                                required
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                <option value="">Select Category</option>
                                {categories
                                    .filter(c => c.type === newTransaction.type)
                                    .map(c => (
                                        <option key={c._id} value={c._id}>{c.name}</option>
                                    ))
                                }
                            </select>
                            {categories.length === 0 && <p className="text-xs text-red-500 mt-1">No categories. Add one first!</p>}
                        </div>

                        {/* Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                            <input
                                type="date"
                                required
                                value={newTransaction.date}
                                onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            />
                        </div>

                        {/* Submit */}
                        <div>
                            <button
                                type="submit"
                                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center justify-center gap-2 h-[38px]"
                            >
                                <Save size={18} /> Save Transaction
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search and Filters */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
                <input
                    type="text"
                    placeholder="Search description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                />
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                >
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <input
                    type="date"
                    value={filterDateFrom}
                    onChange={(e) => setFilterDateFrom(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                />
                <input
                    type="date"
                    value={filterDateTo}
                    onChange={(e) => setFilterDateTo(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                />
            </div>

            <TransactionsTable
                transactions={filteredTransactions}
                onDelete={handleDelete}
                onEdit={handleEdit}
            />
        </div>
    );
};

export default TransactionsPage;
