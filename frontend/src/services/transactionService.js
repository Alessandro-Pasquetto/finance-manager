import { api } from './api';

export const transactionService = {
    getTransactions: () => api.get('/transactions'),
    getAccountTransactions: (accountId) => api.get(`/accounts/${accountId}/transactions`),
    createTransaction: (accountId, transactionData) =>
        api.post(`/accounts/${accountId}/transactions`, transactionData),
    deleteTransaction: (transactionId) =>
        api.delete(`/transactions/${transactionId}`)
};