import { api } from './api';

export const accountService = {
    getAccounts: () => api.get('/accounts'),

    createAccount: (accountData) => api.post('/accounts', accountData)
};