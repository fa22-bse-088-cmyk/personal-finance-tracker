import { useEffect, useState } from 'react';
import categoryService from '../services/categoryService';
import { Trash2, Plus, X, Save, Pencil } from 'lucide-react';

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [newCategory, setNewCategory] = useState({ name: '', type: 'expense' });

    const fetchCategories = async () => {
        try {
            const data = await categoryService.getCategories();
            setCategories(Array.isArray(data) ? data : (data.categories || []));
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                const res = await categoryService.updateCategory(editingId, newCategory);
                // Update local state
                setCategories(categories.map(c => c._id === editingId ? res.category : c));
                setEditingId(null);
            } else {
                const res = await categoryService.createCategory(newCategory);
                setCategories([...categories, res.category]);
            }
            setIsAdding(false);
            setNewCategory({ name: '', type: 'expense' });
        } catch (e) {
            console.error(e);
            alert('Failed to save category');
        }
    };

    const handleEdit = (category) => {
        setEditingId(category._id);
        setNewCategory({ name: category.name, type: category.type });
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this category?')) {
            try {
                await categoryService.deleteCategory(id);
                setCategories(categories.filter(c => c._id !== id));
            } catch (e) {
                alert('Failed to delete category');
            }
        }
    };

    const cancelEdit = () => {
        setIsAdding(false);
        setEditingId(null);
        setNewCategory({ name: '', type: 'expense' });
    };

    if (isLoading) return <div>Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
                <button
                    onClick={() => {
                        cancelEdit();
                        setIsAdding(!isAdding);
                    }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
                >
                    {isAdding ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Add Category</>}
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 bg-white p-4 rounded-lg shadow border border-indigo-100">
                    <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                            <input
                                type="text"
                                value={newCategory.name}
                                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                required
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="e.g. Groceries"
                            />
                        </div>
                        <div className="w-48">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                                value={newCategory.type}
                                onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>
                        <button
                            type="submit"
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center gap-2 h-[38px]"
                        >
                            <Save size={18} /> {editingId ? 'Update' : 'Save'}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {categories.map((category) => (
                        <li key={category._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                            <div className="flex items-center gap-4">
                                <div className={`w-2 h-10 rounded-full ${category.type === 'income' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{category.name}</p>
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${category.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {category.type}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => handleEdit(category)} className="text-gray-400 hover:text-indigo-600 transition-colors">
                                    <Pencil className="h-5 w-5" />
                                </button>
                                <button onClick={() => handleDelete(category._id)} className="text-gray-400 hover:text-red-600 transition-colors">
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                    {categories.length === 0 && !isAdding && (
                        <li className="px-6 py-12 text-gray-500 text-center flex flex-col items-center">
                            <div className="bg-gray-100 p-4 rounded-full mb-3">
                                <Plus className="h-6 w-6 text-gray-400" />
                            </div>
                            <p>No categories yet. Click "Add Category" to get started.</p>
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default CategoriesPage;
