import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { investmentsService } from '../../services/investmentsService';
import InvestmentForm from './InvestmentForm';
import './InvestmentCatalog.css';

const categoryLabels = {
    STOCK: 'Stocks',
    ETF: 'ETFs',
    BOND: 'Bonds',
    MUTUAL_FUND: 'Mutual Funds',
    CRYPTO: 'Cryptocurrencies',
    COMMODITY: 'Commodities',
    REAL_ESTATE: 'Real Estate',
    PENSION_FUND: 'Pension Funds',
    OTHER: 'Other'
};

const categoryColors = {
    STOCK: 'var(--category-stock)',
    ETF: 'var(--category-etf)',
    BOND: 'var(--category-bond)',
    MUTUAL_FUND: 'var(--category-mutual-fund)',
    CRYPTO: 'var(--category-crypto)',
    COMMODITY: 'var(--category-commodity)',
    REAL_ESTATE: 'var(--category-real-estate)',
    PENSION_FUND: 'var(--category-pension-fund)',
    OTHER: 'var(--category-other)'
};

function formatPrice(value) {
    if (value == null) return '—';

    return new Intl.NumberFormat('en-IE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 8
    }).format(value);
}

function formatDate(value) {
    if (!value) return '—';

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).format(new Date(value));
}

function InvestmentCatalog() {
    const navigate = useNavigate();

    const [investments, setInvestments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedInvestment, setSelectedInvestment] = useState(null);
    const [savingInvestment, setSavingInvestment] = useState(false);
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        loadInvestments();
    }, []);

    async function loadInvestments() {
        try {
            setLoading(true);
            setError('');

            const response = await investmentsService.getAll();
            setInvestments(response);
        } catch {
            setError('Unable to load investments.');
        } finally {
            setLoading(false);
        }
    }

    async function handleSaveInvestment(investmentData) {
        try {
            setSaveError('');
            setSavingInvestment(true);

            let savedInvestment;

            if (selectedInvestment) {
                savedInvestment = await investmentsService.update(
                    selectedInvestment.id,
                    investmentData
                );
            } else {
                savedInvestment = await investmentsService.create(
                    investmentData
                );
            }

            setInvestments(current => {
                if (selectedInvestment) {
                    return current.map(investment =>
                        investment.id === savedInvestment.id
                            ? savedInvestment
                            : investment
                    );
                }

                return [...current, savedInvestment];
            });

            setIsFormOpen(false);
            setSelectedInvestment(null);
            setSaveError('');
        } catch (error) {
            setSaveError(error.message || (
                selectedInvestment
                    ? 'Unable to update investment.'
                    : 'Unable to create investment.'
            ));
        } finally {
            setSavingInvestment(false);
        }
    }

    async function handleDelete(investment) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${investment.name}"?`
        );

        if (!confirmed) return;

        try {
            setError('');
            await investmentsService.delete(investment.id);

            setInvestments(current =>
                current.filter(item => item.id !== investment.id)
            );
        } catch {
            setError('Unable to delete investment.');
        }
    }

    function openCreateModal() {
        setSelectedInvestment(null);
        setSaveError('');
        setIsFormOpen(true);
    }

    function openModifyModal(investment) {
        setSelectedInvestment(investment);
        setSaveError('');
        setIsFormOpen(true);
    }

    function closeForm() {
        setIsFormOpen(false);
        setSelectedInvestment(null);
        setSaveError('');
    }

    return (
        <div className="investment-catalog-page">
            <div className="investment-catalog-header">
                <div>
                    <button
                        type="button"
                        className="investment-catalog-back-button"
                        onClick={() => navigate('/investments')}
                    >
                        ← Back to Investments
                    </button>

                    <h1>Investment Catalog</h1>
                </div>

                <button
                    className="investment-catalog-add-button"
                    onClick={openCreateModal}
                >
                    <span>+</span>
                    Add Investment
                </button>
            </div>

            <div className="investment-catalog-section">
                <div className="investment-catalog-section-header">
                    <div>
                        <h2>Registered Investments</h2>
                        <span>{investments.length} investments</span>
                    </div>
                </div>

                {error && (
                    <div className="investment-catalog-message">
                        <p className="error-message">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="investment-catalog-message">
                        Loading investments...
                    </div>
                ) : investments.length === 0 ? (
                    <div className="investment-catalog-message">
                        No investments registered yet.
                    </div>
                ) : (
                    <div className="investment-catalog-table-container">
                        <table className="investment-catalog-table">
                            <thead>
                            <tr>
                                <th>Name</th>
                                <th>ISIN</th>
                                <th>Ticker</th>
                                <th>Exchange</th>
                                <th>Category</th>
                                <th>Currency</th>
                                <th>Current Unit Price</th>
                                <th>Last Price Update</th>
                                <th className="investment-catalog-actions-column"></th>
                            </tr>
                            </thead>

                            <tbody>
                            {investments.map(investment => {
                                const categoryColor =
                                    categoryColors[investment.category] || categoryColors.OTHER;

                                return (
                                    <tr key={investment.id}>
                                        <td className="investment-catalog-name">
                                            {investment.name}
                                        </td>

                                        <td>{investment.isin || '—'}</td>
                                        <td>{investment.ticker || '—'}</td>
                                        <td>{investment.exchange || '—'}</td>

                                        <td>
                                                <span
                                                    className="investment-catalog-category"
                                                    style={{
                                                        backgroundColor: `color-mix(in srgb, ${categoryColor} 12%, transparent)`,
                                                        color: categoryColor
                                                    }}
                                                >
                                                    {categoryLabels[investment.category] || investment.category}
                                                </span>
                                        </td>

                                        <td>{investment.currency}</td>

                                        <td className="investment-catalog-price">
                                            {formatPrice(investment.currentUnitPrice)}
                                        </td>

                                        <td className="investment-catalog-date">
                                            {formatDate(investment.lastPriceUpdate)}
                                        </td>

                                        <td className="investment-catalog-actions">
                                            <button
                                                type="button"
                                                className="investment-catalog-edit-button"
                                                onClick={() => openModifyModal(investment)}
                                                title="Modify investment"
                                                aria-label={`Modify ${investment.name}`}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="investment-catalog-delete-button"
                                                onClick={() => handleDelete(investment)}
                                                title="Delete investment"
                                                aria-label={`Delete ${investment.name}`}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {isFormOpen && (
                <div className="investment-modal-overlay">
                    <div
                        className="investment-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <InvestmentForm
                            key={selectedInvestment?.id ?? 'new'}
                            investment={selectedInvestment}
                            onSave={handleSaveInvestment}
                            onCancel={closeForm}
                            loading={savingInvestment}
                            error={saveError}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default InvestmentCatalog;