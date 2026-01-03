import api from '../../../services/api';

const authService = {
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },
    logout: async () => {
        // Optimistic logout
        await api.post('/auth/logout');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    updatePassword: async (currentPassword, newPassword) => {
        // Since we attached it to /auth/update-password
        const response = await api.post('/auth/update-password', { currentPassword, newPassword });
        return response.data;
    }
};

export default authService;
