import { useState } from 'react';
import './ScheduledTransactionForm.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

const emptyFormData = {
    description: '',
    type: 'EXPENSE',
    category: '',
    accountId: '',
    destinationAccountId: '',
    amount: '',
    frequency: 'MONTHLY',
    startDate: '',
    endDate: ''
};

function ScheduledTransactionForm({
                                      transaction,
                                      accounts,
                                      loadingAccounts,
                                      saving,
                                      error,
                                      onSave,
                                      onCancel
                                  }) {
    const [formData, setFormData] = useState(() => (
        transaction
            ? {
                description: transaction.description ?? '',
                type: transaction.type === 'TRANSFER_OUT'
                    ? 'TRANSFER'
                    : transaction.type,
                category: transaction.category ?? '',
                accountId: String(transaction.accountId ?? ''),
                destinationAccountId: String(transaction.destinationAccountId ?? ''),
                amount: String(transaction.amount ?? ''),
                frequency: transaction.frequency ?? 'MONTHLY',
                startDate: transaction.startDate ?? '',
                endDate: transaction.endDate ?? ''
            }
            : { ...emptyFormData }
    ));

    const [validationError, setValidationError] = useState('');

    const isEditing = Boolean(transaction);
    const isTransfer = formData.type === 'TRANSFER';

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setValidationError('');

        setFormData(previous => ({
            ...previous,
            [name]: value,

            ...(name === 'type' && value === 'TRANSFER'
                ? { category: '' }
                : {}),

            ...(name === 'type' && value !== 'TRANSFER'
                ? { destinationAccountId: '' }
                : {})
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (saving) return;

        setValidationError('');

        if (!formData.accountId) {
            setValidationError('Please select an account.');
            return;
        }

        if (!formData.amount || Number(formData.amount) <= 0) {
            setValidationError('Amount must be greater than zero.');
            return;
        }

        if (isTransfer && !formData.destinationAccountId) {
            setValidationError('Please select a destination account.');
            return;
        }

        if (
            isTransfer &&
            formData.accountId === formData.destinationAccountId
        ) {
            setValidationError('Source and destination accounts must be different.');
            return;
        }

        if (
            formData.endDate &&
            formData.endDate < formData.startDate
        ) {
            setValidationError('End date cannot be before start date.');
            return;
        }

        const requestData = {
            description: formData.description.trim(),
            type: isTransfer ? 'TRANSFER_OUT' : formData.type,
            category: isTransfer
                ? null
                : formData.category.trim() || null,
            accountId: Number(formData.accountId),
            destinationAccountId: isTransfer
                ? Number(formData.destinationAccountId)
                : null,
            amount: Number(formData.amount),
            frequency: formData.frequency,
            startDate: formData.startDate,
            endDate: formData.endDate || null
        };

        onSave(requestData);
    };

    return (
        <div className="scheduled-modal-overlay">
            <div
                className="scheduled-modal"
                onClick={event => event.stopPropagation()}
            >
                <div className="scheduled-modal-header">
                    <h2>
                        {isEditing
                            ? 'Edit Scheduled Transaction'
                            : 'Add Scheduled Transaction'
                        }
                    </h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="scheduled-form-group">
                        <label>Description</label>
                        <input
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="e.g. Monthly Salary"
                            maxLength="100"
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="scheduled-form-row">
                        <div className="scheduled-form-group">
                            <label>Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleInputChange}
                                required
                                disabled={saving}
                            >
                                <option value="EXPENSE">Expense</option>
                                <option value="INCOME">Income</option>
                                <option value="TRANSFER">Transfer</option>
                            </select>
                        </div>

                        {!isTransfer && (
                            <div className="scheduled-form-group">
                                <label>Category</label>
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Salary"
                                    maxLength="100"
                                    required
                                    disabled={saving}
                                />
                            </div>
                        )}
                    </div>

                    <div className="scheduled-form-group">
                        <label>Account</label>
                        <select
                            name="accountId"
                            value={formData.accountId}
                            onChange={handleInputChange}
                            required
                            disabled={loadingAccounts || saving}
                        >
                            <option value="">
                                {loadingAccounts
                                    ? 'Loading accounts...'
                                    : 'Select an account'
                                }
                            </option>

                            {accounts.map(account => (
                                <option
                                    key={account.id}
                                    value={account.id}
                                >
                                    {account.name} ({currencyFormatter.format(Number(account.balance))})
                                </option>
                            ))}
                        </select>
                    </div>

                    {isTransfer && (
                        <div className="scheduled-form-group">
                            <label>Destination Account</label>
                            <select
                                name="destinationAccountId"
                                value={formData.destinationAccountId}
                                onChange={handleInputChange}
                                required
                                disabled={loadingAccounts || saving}
                            >
                                <option value="">
                                    Select destination account
                                </option>

                                {accounts
                                    .filter(account =>
                                        String(account.id) !== formData.accountId
                                    )
                                    .map(account => (
                                        <option
                                            key={account.id}
                                            value={account.id}
                                        >
                                            {account.name} ({currencyFormatter.format(Number(account.balance))})
                                        </option>
                                    ))}
                            </select>
                        </div>
                    )}

                    <div className="scheduled-form-row">
                        <div className="scheduled-form-group">
                            <label>Amount (€)</label>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleInputChange}
                                min="0.01"
                                max="999999999999999"
                                step="0.0001"
                                placeholder="0.00"
                                required
                                disabled={saving}
                            />
                        </div>

                        <div className="scheduled-form-group">
                            <label>Frequency</label>
                            <select
                                name="frequency"
                                value={formData.frequency}
                                onChange={handleInputChange}
                                required
                                disabled={saving}
                            >
                                <option value="DAILY">Daily</option>
                                <option value="WEEKLY">Weekly</option>
                                <option value="MONTHLY">Monthly</option>
                                <option value="YEARLY">Yearly</option>
                            </select>
                        </div>
                    </div>

                    <div className="scheduled-form-row">
                        <div className="scheduled-form-group">
                            <label>Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleInputChange}
                                required
                                disabled={saving}
                            />
                        </div>

                        <div className="scheduled-form-group">
                            <label>
                                End Date <span>(Optional)</span>
                            </label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleInputChange}
                                min={formData.startDate || undefined}
                                disabled={saving}
                            />
                        </div>
                    </div>

                    {(validationError || error) && (
                        <p className="error-message">
                            {validationError || error}
                        </p>
                    )}

                    <div className="scheduled-modal-actions">
                        <button
                            type="button"
                            className="scheduled-cancel-button"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="scheduled-confirm-button"
                            disabled={
                                loadingAccounts ||
                                accounts.length === 0 ||
                                saving
                            }
                        >
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Save Changes'
                                    : 'Add Transaction'
                            }
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ScheduledTransactionForm;