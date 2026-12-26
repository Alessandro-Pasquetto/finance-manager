import { api } from './api';

export const scheduledTransactionsService = {
    getAll: () =>
        api.get('/scheduled-transactions'),

    create: (scheduledTransactionData) =>
        api.post('/scheduled-transactions', scheduledTransactionData),

    update: (scheduledTransactionId, scheduledTransactionData) =>
        api.put(`/scheduled-transactions/${scheduledTransactionId}`, scheduledTransactionData),

    updateStatus: (scheduledTransactionId, status) =>
        api.patch(`/scheduled-transactions/${scheduledTransactionId}/status`, {
            status
        }),

    delete: (scheduledTransactionId) =>
        api.delete(`/scheduled-transactions/${scheduledTransactionId}`)
};