import { api } from './api';

export const transfersService = {
    create: (transferData) => api.post('/transfers', transferData),
    delete: (transactionId) =>
        api.delete(`/transfers/by-transaction/${transactionId}`)
};