import { useState } from 'react';
import { tradesService } from '../../services/tradesService';
import InvestmentSelect from '../investments/InvestmentSelect';
import './AddTrade.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

function formatCurrency(value) {
    return currencyFormatter.format(value);
}

function getToday() {
    const today = new Date();
    const offset = today.getTimezoneOffset();

    return new Date(today.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
}

function AddTrade({ investments, accounts, onCancel, onSuccess }) {
    const [formData, setFormData] = useState({
        type: 'BUY',
        investmentId: '',
        accountId: '',
        quantity: '',
        unitPrice: '',
        commission: '0',
        executedAt: getToday()
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const quantity = Number(formData.quantity) || 0;
    const unitPrice = Number(formData.unitPrice) || 0;
    const commission = Number(formData.commission) || 0;
    const subtotal = quantity * unitPrice;

    const total = formData.type === 'BUY'
        ? subtotal + commission
        : subtotal - commission;

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setError('');
    }

    function handleInvestmentChange(value) {
        setFormData(previous => ({
            ...previous,
            investmentId: value
        }));

        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!formData.investmentId || !formData.accountId) {
            setError('Please select an investment and a bank account.');
            return;
        }

        if (quantity <= 0 || unitPrice <= 0) {
            setError('Quantity and unit price must be greater than zero.');
            return;
        }

        if (commission < 0) {
            setError('Commission cannot be negative.');
            return;
        }

        if (formData.type === 'SELL' && commission >= subtotal) {
            setError('Commission must be lower than the sale amount.');
            return;
        }

        setLoading(true);
        setError('');

        const tradeData = {
            type: formData.type,
            investmentId: Number(formData.investmentId),
            accountId: Number(formData.accountId),
            quantity,
            unitPrice,
            commission,
            executedAt: formData.executedAt
        };

        try {
            await tradesService.create(tradeData);
            await onSuccess();
        } catch (error) {
            setError(error.message || 'An error occurred while saving the trade.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="trade-modal-overlay">
            <div
                className="trade-modal"
                onClick={event => event.stopPropagation()}
            >
                <div className="trade-modal-header">
                    <h2 className="trade-modal-title">New Trade</h2>
                </div>

                <form className="trade-form" onSubmit={handleSubmit}>
                    <div className="trade-form-fields">

                        <div className="trade-form-field">
                            <label htmlFor="trade-type">Type</label>
                            <select
                                id="trade-type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                disabled={loading}
                            >
                                <option value="BUY">Buy</option>
                                <option value="SELL">Sell</option>
                            </select>
                        </div>

                        <div className="trade-form-field">
                            <label htmlFor="trade-investment">Investment</label>

                            <InvestmentSelect
                                investments={investments}
                                value={formData.investmentId}
                                onChange={handleInvestmentChange}
                                disabled={loading}
                            />
                        </div>

                        <div className="trade-form-field">
                            <label htmlFor="trade-account">Bank Account</label>
                            <select
                                id="trade-account"
                                name="accountId"
                                value={formData.accountId}
                                onChange={handleChange}
                                disabled={loading}
                                required
                            >
                                <option value="">Select a bank account</option>

                                {accounts.map(account => (
                                    <option key={account.id} value={account.id}>
                                        {account.name}
                                        {account.bank ? ` - ${account.bank}` : ''}
                                        {' '}
                                        ({formatCurrency(account.balance)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="trade-form-row">
                            <div className="trade-form-field">
                                <label htmlFor="trade-quantity">Quantity</label>
                                <input
                                    id="trade-quantity"
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    min="0.00000001"
                                    step="any"
                                    placeholder="0.00"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="trade-form-field">
                                <label htmlFor="trade-unit-price">Unit Price (€)</label>
                                <input
                                    id="trade-unit-price"
                                    type="number"
                                    name="unitPrice"
                                    value={formData.unitPrice}
                                    onChange={handleChange}
                                    min="0.00000001"
                                    step="any"
                                    placeholder="0.00"
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        <div className="trade-form-row">
                            <div className="trade-form-field">
                                <label htmlFor="trade-commission">Commission (€)</label>
                                <input
                                    id="trade-commission"
                                    type="number"
                                    name="commission"
                                    value={formData.commission}
                                    onChange={handleChange}
                                    min="0"
                                    step="any"
                                    placeholder="0.00"
                                    disabled={loading}
                                />
                            </div>

                            <div className="trade-form-field">
                                <label htmlFor="trade-date">Date</label>
                                <input
                                    id="trade-date"
                                    type="date"
                                    name="executedAt"
                                    value={formData.executedAt}
                                    onChange={handleChange}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        <div className="trade-form-total">
                            <span>
                                {formData.type === 'BUY'
                                    ? 'Total to pay'
                                    : 'Net sale proceeds'}
                            </span>
                            <strong>{formatCurrency(total)}</strong>
                        </div>
                    </div>

                    {error && (
                        <p className="trade-form-error">{error}</p>
                    )}

                    <div className="trade-form-actions">
                        <button
                            type="button"
                            className="trade-form-cancel"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="trade-form-submit"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Trade'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddTrade;