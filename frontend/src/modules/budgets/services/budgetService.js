import api from '../../../services/api';

const budgetService = {
    getBudgets: async () => {
        const response = await api.get('/user/budgets');
        return response.data;
    },
    createBudget: async (data) => {
        const response = await api.post('/user/budgets', data);
        return response.data;
    },
};

export default budgetService;
