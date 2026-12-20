import { useState } from 'react';
import { transactionService } from '../../services/transactionService';
import './AddTransaction.css';

function AddTransaction({ accounts, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        accountId: '',
        amount: '',
        type: 'EXPENSE',
        description: '',
        category: '',
        date: new Date().toISOString().slice(0, 10)
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!formData.accountId) {
            setError('Please select an account.');
            return;
        }

        try {
            setLoading(true);
            const { accountId, ...transactionData } = formData;

            await transactionService.createTransaction(
                Number(accountId),
                {
                    ...transactionData,
                    amount: Number(transactionData.amount)
                }
            );

            onSuccess();
        } catch (error) {
            setError(error.message || 'Unable to create transaction.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="transaction-modal-overlay" onClick={onClose}>
            <div
                className="transaction-modal"
                onClick={event => event.stopPropagation()}
            >
                <div className="transaction-modal-header">
                    <div>
                        <h2>Add Transaction</h2>
                        <p>Enter the details of your transaction.</p>
                    </div>
                    <button
                        type="button"
                        className="transaction-modal-close"
                        onClick={onClose}
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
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
                            {accounts.map(account => (
                                <option key={account.id} value={account.id}>
                                    {account.name}
                                </option>
                            ))}
                        </select>
                    </div>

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

                    <div className="transaction-form-row">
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
                    </div>

                    {error && (
                        <p className="transaction-form-error">{error}</p>
                    )}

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
                            {loading ? 'Saving...' : 'Add Transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddTransaction;