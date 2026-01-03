import api from '../../../services/api';

const transactionService = {
    getTransactions: async () => {
        const response = await api.get('/user/transactions');
        return response.data;
    },
    createTransaction: async (data) => {
        const response = await api.post('/user/transactions', data);
        return response.data;
    },
    updateTransaction: async (id, data) => {
        const response = await api.put(`/user/transactions/${id}`, data);
        return response.data;
    },
    deleteTransaction: async (id) => {
        const response = await api.delete(`/user/transactions/${id}`);
        return response.data;
    },
};

export default transactionService;
