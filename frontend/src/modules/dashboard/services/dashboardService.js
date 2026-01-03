import api from '../../../services/api';

const dashboardService = {
    getSummary: async () => {
        const response = await api.get('/user/reports/summary');
        return response.data;
    },
    getRecent: async () => {
        // Re-use standard transactions endpoint with limit (backend doesn't support limit param yet, but we can slice in frontend for now or update backend. 
        // Let's assume we fetch all and slice for MVP or add limit to backend if needed.
        // Actually, let's just use the transactionService logic here or import it? 
        // Better: let's update backend to support limit or just fetch standard list.
        const response = await api.get('/user/transactions');
        return response.data;
    }
};

export default dashboardService;
