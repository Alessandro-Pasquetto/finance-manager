import { api } from './api';

export const transactionsService = {
    getAll: () => api.get('/transactions'),
    getByAccountId: (accountId) => api.get(`/accounts/${accountId}/transactions`),
    create: (accountId, transactionData) =>
        api.post(`/accounts/${accountId}/transactions`, transactionData),
    delete: (transactionId) =>
        api.delete(`/transactions/${transactionId}`)
};