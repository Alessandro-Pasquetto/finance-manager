import { api } from './api';

export const accountsService = {
    getAll: () => api.get('/accounts'),
    getById: (id) => api.get(`/accounts/${id}`),
    create: (accountData) => api.post('/accounts', accountData),
    delete: (id) => api.delete(`/accounts/${id}`)
};