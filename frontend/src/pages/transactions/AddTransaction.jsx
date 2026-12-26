import { useState } from 'react';
import './AddTransaction.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

function AddTransaction({ accounts, onCancel, onSave, loading, error }) {
    const [formData, setFormData] = useState({
        accountId: '',
        destinationAccountId: '',
        amount: '',
        type: 'EXPENSE',
        description: '',
        category: '',
        date: new Date().toISOString().slice(0, 10)
    });

    const isTransfer = formData.type === 'TRANSFER';

    const availableAccounts = accounts.filter(
        account => String(account.id) !== formData.destinationAccountId
    );

    const availableDestinationAccounts = accounts.filter(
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
            ...(name === 'accountId' && value === previous.destinationAccountId
                ? { destinationAccountId: '' }
                : {}),
            ...(name === 'destinationAccountId' && value === previous.accountId
                ? { accountId: '' }
                : {})
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (!formData.accountId) {
            return;
        }

        if (isTransfer && !formData.destinationAccountId) {
            return;
        }

        onSave(formData);
    }

    return (
        <div className="transaction-modal-overlay">
            <div className="transaction-modal" onClick={event => event.stopPropagation()}>
                <div className="transaction-modal-header">
                    <div>
                        <h2>Add Transaction</h2>
                        <p>Enter the details of your transaction.</p>
                    </div>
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
                                disabled={loading}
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
                                disabled={loading}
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
                            disabled={loading}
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
                            <label htmlFor="destinationAccountId">Destination Account</label>
                            <select
                                id="destinationAccountId"
                                name="destinationAccountId"
                                value={formData.destinationAccountId}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            >
                                <option value="">Select a destination account</option>
                                {availableDestinationAccounts.map(account => (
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
                                disabled={loading}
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
                            disabled={loading}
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
                            disabled={loading}
                        />
                    </div>

                    {error && (
                        <p className="transaction-form-error">{error}</p>
                    )}

                    <div className="transaction-modal-actions">
                        <button
                            type="button"
                            className="transaction-cancel-button"
                            onClick={onCancel}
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