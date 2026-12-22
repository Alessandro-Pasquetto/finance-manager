import { api } from './api';

export const tradesService = {
    getAll: () => api.get('/trades'),
    create: (trade) => api.post('/trades', trade)
};