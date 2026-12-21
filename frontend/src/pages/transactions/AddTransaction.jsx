import { useState } from 'react';
import { transactionService } from '../../services/transactionService';
import { transferService } from '../../services/transferService';
import './AddTransaction.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

function AddTransaction({ accounts, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        accountId: '',
        beneficiaryAccountId: '',
        amount: '',
        type: 'EXPENSE',
        description: '',
        category: '',
        date: new Date().toISOString().slice(0, 10)
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const isTransfer = formData.type === 'TRANSFER';

    const availableAccounts = accounts.filter(
        account => String(account.id) !== formData.beneficiaryAccountId
    );

    const availableBeneficiaryAccounts = accounts.filter(
        account => String(account.id) !== formData.accountId
    );

    function formatCurrency(amount) {
        return currencyFormatter.format(Number(amount));
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value,
            ...(name === 'accountId' && value === previous.beneficiaryAccountId
                ? { beneficiaryAccountId: '' }
                : {}),
            ...(name === 'beneficiaryAccountId' && value === previous.accountId
                ? { accountId: '' }
                : {})
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!formData.accountId) {
            setError('Please select an account.');
            return;
        }

        if (isTransfer && !formData.beneficiaryAccountId) {
            setError('Please select a beneficiary account.');
            return;
        }

        try {
            setLoading(true);

            let createdTransactions;

            if (isTransfer) {
                const transferRequest = {
                    sourceAccountId: Number(formData.accountId),
                    beneficiaryAccountId: Number(formData.beneficiaryAccountId),
                    amount: Number(formData.amount),
                    description: formData.description,
                    date: formData.date
                };

                createdTransactions = await transferService.createTransfer(transferRequest);
            } else {
                createdTransactions = await transactionService.createTransaction(
                    Number(formData.accountId),
                    {
                        amount: Number(formData.amount),
                        type: formData.type,
                        description: formData.description,
                        category: formData.category,
                        date: formData.date
                    }
                );
            }

            await onSuccess(createdTransactions);
        } catch (error) {
            setError(error.message || 'Unable to create transaction.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="transaction-modal-overlay" onClick={onClose}>
            <div className="transaction-modal" onClick={event => event.stopPropagation()}>
                <div className="transaction-modal-header">
                    <div>
                        <h2>Add Transaction</h2>
                        <p>Enter the details of your transaction.</p>
                    </div>
                    <button
                        type="button"
                        className="transaction-modal-close"
                        onClick={onClose}
                        disabled={loading}
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="transaction-form-row">
                        <div className="transaction-form-group">
                            <label htmlFor="type">Type</label>
                            <select
                                id="type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                required
                            >
                                <option value="EXPENSE">Expense</option>
                                <option value="INCOME">Income</option>
                                <option value="TRANSFER">Transfer</option>
                            </select>
                        </div>
                        <div className="transaction-form-group">
                            <label htmlFor="amount">Amount (€)</label>
                            <input
                                id="amount"
                                name="amount"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="transaction-form-group">
                        <label htmlFor="accountId">Account</label>
                        <select
                            id="accountId"
                            name="accountId"
                            value={formData.accountId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select an account</option>
                            {availableAccounts.map(account => (
                                <option key={account.id} value={account.id}>
                                    {account.name} ({formatCurrency(account.balance)})
                                </option>
                            ))}
                        </select>
                    </div>

                    {isTransfer && (
                        <div className="transaction-form-group">
                            <label htmlFor="beneficiaryAccountId">Beneficiary Account</label>
                            <select
                                id="beneficiaryAccountId"
                                name="beneficiaryAccountId"
                                value={formData.beneficiaryAccountId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a beneficiary account</option>
                                {availableBeneficiaryAccounts.map(account => (
                                    <option key={account.id} value={account.id}>
                                        {account.name} ({formatCurrency(account.balance)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {!isTransfer && (
                        <div className="transaction-form-group">
                            <label htmlFor="category">Category</label>
                            <input
                                id="category"
                                name="category"
                                type="text"
                                maxLength="100"
                                placeholder="e.g. Food & Groceries"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="transaction-form-group">
                        <label htmlFor="description">Description</label>
                        <input
                            id="description"
                            name="description"
                            type="text"
                            maxLength="255"
                            placeholder="e.g. Grocery Shopping"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="transaction-form-group">
                        <label htmlFor="date">Date</label>
                        <input
                            id="date"
                            name="date"
                            type="date"
                            value={formData.date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && <p className="transaction-form-error">{error}</p>}

                    <div className="transaction-modal-actions">
                        <button
                            type="button"
                            className="transaction-cancel-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="transaction-submit-button"
                            disabled={loading || accounts.length === 0}
                        >
                            {loading
                                ? 'Saving...'
                                : isTransfer
                                    ? 'Add Transfer'
                                    : 'Add Transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddTransaction;