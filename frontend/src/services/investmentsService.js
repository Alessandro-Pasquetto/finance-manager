import { api } from './api';

export const investmentsService = {
    getAll: () => api.get('/investments'),
    create: (investment) => api.post('/investments', investment),
    update: (id, investment) => api.put(`/investments/${id}`, investment),
    delete: (id) => api.delete(`/investments/${id}`)
};