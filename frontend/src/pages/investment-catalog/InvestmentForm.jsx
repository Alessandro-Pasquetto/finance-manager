import { useState } from 'react';
import { investmentsService } from '../../services/investmentsService';
import './InvestmentForm.css';

function InvestmentForm({ investment, onSuccess, onCancel }) {
    const isModifying = investment !== null && investment !== undefined;

    const [formData, setFormData] = useState({
        name: investment?.name ?? '',
        isin: investment?.isin ?? '',
        ticker: investment?.ticker ?? '',
        exchange: investment?.exchange ?? '',
        category: investment?.category ?? '',
        currency: investment?.currency ?? 'EUR',
        currentUnitPrice: investment?.currentUnitPrice ?? ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData(current => ({ ...current, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        try {
            setLoading(true);

            const investmentData = {
                name: formData.name.trim(),
                isin: formData.isin.trim() || null,
                ticker: formData.ticker.trim() || null,
                exchange: formData.exchange.trim() || null,
                category: formData.category,
                currency: formData.currency,
                currentUnitPrice: formData.currentUnitPrice === ''
                    ? null
                    : formData.currentUnitPrice
            };

            if (isModifying) {
                await investmentsService.update(investment.id, investmentData);
            } else {
                await investmentsService.create(investmentData);
            }

            await onSuccess();
        } catch (error) {
            setError(error.message || (
                isModifying
                    ? 'Unable to update investment.'
                    : 'Unable to create investment.'
            ));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="investment-form">
            <div className="investment-form-header">
                <div className="investment-form-title">
                    <div>
                        <h2>{isModifying ? 'Modify Investment' : 'Add Investment'}</h2>
                        <p>
                            {isModifying
                                ? 'Update the investment information.'
                                : 'Register a new investment in your catalog.'}
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="investment-form-fields">
                    <div className="investment-form-field">
                        <label htmlFor="name">Name</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Apple Inc."
                            maxLength={150}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="isin">ISIN</label>
                        <input
                            id="isin"
                            name="isin"
                            type="text"
                            value={formData.isin}
                            onChange={handleChange}
                            placeholder="e.g. US0378331005"
                            maxLength={12}
                            disabled={loading}
                        />
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="ticker">Ticker</label>
                        <input
                            id="ticker"
                            name="ticker"
                            type="text"
                            value={formData.ticker}
                            onChange={handleChange}
                            placeholder="e.g. AAPL"
                            maxLength={30}
                            disabled={loading}
                        />
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="exchange">Exchange</label>
                        <input
                            id="exchange"
                            name="exchange"
                            type="text"
                            value={formData.exchange}
                            onChange={handleChange}
                            placeholder="e.g. NASDAQ"
                            maxLength={50}
                            disabled={loading}
                        />
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        >
                            <option value="" disabled>Select a category</option>
                            <option value="STOCK">Stocks</option>
                            <option value="ETF">ETFs</option>
                            <option value="BOND">Bonds</option>
                            <option value="MUTUAL_FUND">Mutual Funds</option>
                            <option value="CRYPTO">Cryptocurrencies</option>
                            <option value="COMMODITY">Commodities</option>
                            <option value="REAL_ESTATE">Real Estate</option>
                            <option value="PENSION_FUND">Pension Funds</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="currency">Currency</label>
                        <select
                            id="currency"
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        >
                            <option value="EUR">EUR (€)</option>
                            <option value="USD">USD ($)</option>
                            <option value="GBP">GBP (£)</option>
                            <option value="CHF">CHF (Fr)</option>
                            <option value="JPY">JPY (¥)</option>
                        </select>
                    </div>

                    <div className="investment-form-field">
                        <label htmlFor="currentUnitPrice">Current Unit Price</label>
                        <input
                            id="currentUnitPrice"
                            name="currentUnitPrice"
                            type="number"
                            value={formData.currentUnitPrice}
                            onChange={handleChange}
                            placeholder="e.g. 185.50"
                            min="0"
                            step="0.00000001"
                            disabled={loading}
                        />
                    </div>
                </div>

                {error && (
                    <p className="investment-form-error">{error}</p>
                )}

                <div className="investment-form-actions">
                    <button
                        type="button"
                        className="investment-form-cancel-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="investment-form-save-button"
                        disabled={loading}
                    >
                        {loading
                            ? 'Saving...'
                            : isModifying
                                ? 'Modify Investment'
                                : 'Add Investment'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default InvestmentForm;