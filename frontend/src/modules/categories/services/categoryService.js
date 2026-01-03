import api from '../../../services/api';

const categoryService = {
    getCategories: async () => {
        const response = await api.get('/user/categories');
        return response.data;
    },
    createCategory: async (data) => {
        const response = await api.post('/user/categories', data);
        return response.data;
    },
    updateCategory: async (id, data) => {
        const response = await api.put(`/user/categories/${id}`, data);
        return response.data;
    },
    deleteCategory: async (id) => {
        const response = await api.delete(`/user/categories/${id}`);
        return response.data;
    },
};

export default categoryService;
