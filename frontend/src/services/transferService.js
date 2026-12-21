import { api } from './api';

export const transferService = {
    createTransfer: (transferData) => api.post('/transfers', transferData),
    deleteTransfer: (transactionId) =>
        api.delete(`/transfers/by-transaction/${transactionId}`)
};