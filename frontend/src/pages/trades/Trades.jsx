import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Trash2,
    ArrowDownLeft,
    ArrowUpRight
} from 'lucide-react';
import { tradesService } from '../../services/tradesService';
import './Trades.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

const quantityFormatter = new Intl.NumberFormat('en-IE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 8
});

const priceFormatter = new Intl.NumberFormat('en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8
});

const dateRanges = [
    { value: 'ALL', label: 'All time' },
    { value: 'LAST_DAY', label: 'Last day' },
    { value: 'LAST_WEEK', label: 'Last week' },
    { value: 'LAST_MONTH', label: 'Last month' },
    { value: 'LAST_6_MONTHS', label: 'Last 6 months' },
    { value: 'LAST_YEAR', label: 'Last year' }
];

function formatCurrency(value) {
    return currencyFormatter.format(value ?? 0);
}

function formatQuantity(value) {
    return quantityFormatter.format(value ?? 0);
}

function formatPrice(value) {
    if (value == null) return '—';
    return `€${priceFormatter.format(value)}`;
}

function formatDate(value) {
    if (!value) return '—';

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB');
}

function getDateCutoff(range) {
    const today = new Date();
    const cutoff = new Date(today);

    switch (range) {
        case 'LAST_DAY':
            cutoff.setDate(today.getDate() - 1);
            break;
        case 'LAST_WEEK':
            cutoff.setDate(today.getDate() - 7);
            break;
        case 'LAST_MONTH':
            cutoff.setMonth(today.getMonth() - 1);
            break;
        case 'LAST_6_MONTHS':
            cutoff.setMonth(today.getMonth() - 6);
            break;
        case 'LAST_YEAR':
            cutoff.setFullYear(today.getFullYear() - 1);
            break;
        default:
            return null;
    }

    return cutoff.toISOString().split('T')[0];
}

function Trades() {
    const navigate = useNavigate();

    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingTradeId, setDeletingTradeId] = useState(null);

    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState('ALL');
    const [selectedTypes, setSelectedTypes] = useState(['BUY', 'SELL']);
    const [selectedAccount, setSelectedAccount] = useState('ALL');
    const [selectedInvestment, setSelectedInvestment] = useState('ALL');

    useEffect(() => {
        loadTrades();
    }, []);

    async function loadTrades() {
        try {
            setLoading(true);
            setError('');

            const response = await tradesService.getAll();

            const sortedTrades = [...response].sort((a, b) => {
                const dateComparison = b.date.localeCompare(a.date);

                if (dateComparison !== 0) {
                    return dateComparison;
                }

                return (b.createdAt || '').localeCompare(a.createdAt || '');
            });

            setTrades(sortedTrades);
        } catch {
            setError('Unable to load trades.');
        } finally {
            setLoading(false);
        }
    }

    async function handleDeleteTrade(trade) {
        const confirmed = window.confirm(
            `Are you sure you want to delete this ${trade.type.toLowerCase()} trade for "${trade.investmentName}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingTradeId(trade.id);
            setError('');

            await tradesService.delete(trade.id);

            setTrades(current =>
                current.filter(item => item.id !== trade.id)
            );
        } catch {
            setError('Unable to delete trade.');
        } finally {
            setDeletingTradeId(null);
        }
    }

    function handleTypeChange(type) {
        setSelectedTypes(current => {
            if (current.includes(type)) {
                return current.filter(item => item !== type);
            }

            return [...current, type];
        });
    }

    function handleAllTypesChange() {
        if (selectedTypes.length === 2) {
            setSelectedTypes([]);
        } else {
            setSelectedTypes(['BUY', 'SELL']);
        }
    }

    const accounts = [...new Map(
        trades.map(trade => [
            trade.accountId,
            {
                id: trade.accountId,
                name: trade.accountName
            }
        ])
    ).values()].sort((a, b) => a.name.localeCompare(b.name));

    const investments = [...new Map(
        trades.map(trade => [
            trade.investmentId,
            {
                id: trade.investmentId,
                name: trade.investmentName
            }
        ])
    ).values()].sort((a, b) => a.name.localeCompare(b.name));

    const dateCutoff = getDateCutoff(dateRange);

    const filteredTrades = trades.filter(trade => {
        const matchesSearch =
            trade.investmentName.toLowerCase().includes(search.toLowerCase()) ||
            trade.accountName.toLowerCase().includes(search.toLowerCase());

        const matchesDate =
            !dateCutoff || trade.date >= dateCutoff;

        const matchesType =
            selectedTypes.includes(trade.type);

        const matchesAccount =
            selectedAccount === 'ALL' ||
            String(trade.accountId) === selectedAccount;

        const matchesInvestment =
            selectedInvestment === 'ALL' ||
            String(trade.investmentId) === selectedInvestment;

        return (
            matchesSearch &&
            matchesDate &&
            matchesType &&
            matchesAccount &&
            matchesInvestment
        );
    });

    const totalBought = filteredTrades
        .filter(trade => trade.type === 'BUY')
        .reduce((sum, trade) => sum + Number(trade.total || 0), 0);

    const totalSold = filteredTrades
        .filter(trade => trade.type === 'SELL')
        .reduce((sum, trade) => sum + Number(trade.total || 0), 0);

    return (
        <div className="trades-page">
            <div className="trades-header">
                <div>
                    <button
                        type="button"
                        className="trades-back-button"
                        onClick={() => navigate('/investments')}
                    >
                        ← Back to Investments
                    </button>

                    <h1>Trades</h1>
                    <p>Manage and track your investment trades.</p>
                </div>
            </div>

            <div className="trades-summary">
                <div className="trades-summary-card">
                    <div className="trades-summary-heading">
                        <span className="trades-summary-label">Total Bought</span>

                        <div className="trades-summary-icon bought-icon">
                            <ArrowDownLeft size={20} strokeWidth={2} />
                        </div>
                    </div>

                    <span className="trades-summary-value trades-bought">
                        {formatCurrency(totalBought)}
                    </span>
                </div>

                <div className="trades-summary-card">
                    <div className="trades-summary-heading">
                        <span className="trades-summary-label">Total Sold</span>

                        <div className="trades-summary-icon sold-icon">
                            <ArrowUpRight size={20} strokeWidth={2} />
                        </div>
                    </div>

                    <span className="trades-summary-value trades-sold">
                        {formatCurrency(totalSold)}
                    </span>
                </div>
            </div>

            <p className="trades-summary-description">
                Summary based on the trades matching the filters below.
            </p>

            <div className="trades-section">
                <div className="trades-section-header">
                    <div>
                        <h2>Trade History</h2>
                        <span>{filteredTrades.length} trades</span>
                    </div>
                </div>

                <div className="trades-filters">
                    <input
                        type="text"
                        className="trades-search"
                        placeholder="Search investments or accounts..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <select
                        value={dateRange}
                        onChange={event => setDateRange(event.target.value)}
                    >
                        {dateRanges.map(range => (
                            <option key={range.value} value={range.value}>
                                {range.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedAccount}
                        onChange={event => setSelectedAccount(event.target.value)}
                    >
                        <option value="ALL">All accounts</option>

                        {accounts.map(account => (
                            <option key={account.id} value={account.id}>
                                {account.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedInvestment}
                        onChange={event => setSelectedInvestment(event.target.value)}
                    >
                        <option value="ALL">All investments</option>

                        {investments.map(investment => (
                            <option key={investment.id} value={investment.id}>
                                {investment.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="trades-type-filters">
                    <label>
                        <input
                            type="checkbox"
                            checked={selectedTypes.length === 2}
                            onChange={handleAllTypesChange}
                        />
                        All
                    </label>

                    <label>
                        <input
                            type="checkbox"
                            checked={selectedTypes.includes('BUY')}
                            onChange={() => handleTypeChange('BUY')}
                        />
                        Buy
                    </label>

                    <label>
                        <input
                            type="checkbox"
                            checked={selectedTypes.includes('SELL')}
                            onChange={() => handleTypeChange('SELL')}
                        />
                        Sell
                    </label>
                </div>

                {error && (
                    <div className="trades-message">
                        <p className="error-message">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="trades-message">
                        Loading trades...
                    </div>
                ) : filteredTrades.length === 0 ? (
                    <div className="trades-message">
                        No trades found.
                    </div>
                ) : (
                    <div className="trades-table-wrapper">
                        <table className="trades-table">
                            <thead>
                            <tr>
                                <th>Date</th>
                                <th>Investment</th>
                                <th>Type</th>
                                <th>Account</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Commission</th>
                                <th>Cost Basis</th>
                                <th>Total</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredTrades.map(trade => {
                                const isDeleting = deletingTradeId === trade.id;

                                return (
                                    <tr key={trade.id}>
                                        <td className="trades-date">
                                            {formatDate(trade.date)}
                                        </td>

                                        <td className="trades-investment-name">
                                            {trade.investmentName}
                                        </td>

                                        <td>
                                                <span className={`trade-type trade-type-${trade.type.toLowerCase()}`}>
                                                    {trade.type}
                                                </span>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/accounts/${trade.accountId}`}
                                                className="trade-account-link"
                                            >
                                                {trade.accountName}
                                            </Link>
                                        </td>

                                        <td className="trades-numeric">
                                            {formatQuantity(trade.quantity)}
                                        </td>

                                        <td className="trades-numeric">
                                            {formatPrice(trade.unitPrice)}
                                        </td>

                                        <td className="trades-numeric">
                                            {formatCurrency(trade.commission)}
                                        </td>

                                        <td className="trades-numeric">
                                            {trade.costBasis == null
                                                ? '—'
                                                : formatCurrency(trade.costBasis)}
                                        </td>

                                        <td className={`trades-total trades-numeric ${trade.type === 'BUY' ? 'trades-bought' : 'trades-sold'}`}>
                                            {trade.type === 'BUY' ? '-' : '+'}
                                            {formatCurrency(trade.total)}
                                        </td>

                                        <td className="trades-actions">
                                            <button
                                                type="button"
                                                className="delete-trade-button"
                                                onClick={() => handleDeleteTrade(trade)}
                                                disabled={deletingTradeId !== null}
                                                title={isDeleting ? 'Deleting...' : 'Delete trade'}
                                                aria-label={isDeleting ? 'Deleting trade' : `Delete ${trade.type.toLowerCase()} trade for ${trade.investmentName}`}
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
        </div>
    );
}

export default Trades;