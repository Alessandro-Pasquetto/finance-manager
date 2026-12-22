import { api } from './api';

export const positionsService = {
    getAll: () => api.get('/positions')
};