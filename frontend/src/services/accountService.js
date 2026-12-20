import { api } from './api';

export const accountService = {
    getAccounts: () => api.get('/accounts'),
    getAccount: (id) => api.get(`/accounts/${id}`),
    createAccount: (accountData) => api.post('/accounts', accountData)
};