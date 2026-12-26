import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Landmark,
    Wallet,
    TrendingUp
} from 'lucide-react';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer
} from 'recharts';

import { accountsService } from '../../services/accountsService';
import { investmentsService } from '../../services/investmentsService';
import { positionsService } from '../../services/positionsService';
import { tradesService } from '../../services/tradesService';
import AddTrade from './AddTrade';
import './Investments.css';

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

function formatCurrency(value, currency = 'EUR', maximumFractionDigits = 2) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits
    }).format(value);
}

function Investments() {
    const navigate = useNavigate();

    const [positions, setPositions] = useState([]);
    const [investments, setInvestments] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [showAddTrade, setShowAddTrade] = useState(false);
    const [loadingPositions, setLoadingPositions] = useState(true);
    const [loadingAccounts, setLoadingAccounts] = useState(false);
    const [error, setError] = useState('');

    const [savingTrade, setSavingTrade] = useState(false);
    const [tradeError, setTradeError] = useState('');

    const loadPositions = useCallback(async () => {
        try {
            setError('');

            const data = await positionsService.getAll();
            setPositions(data);
        } catch (error) {
            setError(error.message || 'Unable to load investment positions.');
        } finally {
            setLoadingPositions(false);
        }
    }, []);

    useEffect(() => {
        loadPositions();
    }, [loadPositions]);

    const portfolio = positions.map(position => {
        const currentUnitPrice = position.currentUnitPrice ?? 0;
        const positionCurrentValue = position.quantity * currentUnitPrice;
        const isEuro = position.currency === 'EUR';

        const profit = isEuro
            ? positionCurrentValue - position.investedAmount
            : null;

        const profitPercentage = isEuro && position.investedAmount > 0
            ? (profit / position.investedAmount) * 100
            : null;

        return {
            ...position,
            currentUnitPrice,
            currentValue: positionCurrentValue,
            profit,
            profitPercentage
        };
    });

    const euroPortfolio = portfolio.filter(
        position => position.currency === 'EUR'
    );

    const totalInvested = portfolio.reduce(
        (total, position) => total + position.investedAmount,
        0
    );

    const currentValue = euroPortfolio.reduce(
        (total, position) => total + position.currentValue,
        0
    );

    const euroTotalInvested = euroPortfolio.reduce(
        (total, position) => total + position.investedAmount,
        0
    );

    const profitLoss = euroPortfolio.reduce(
        (total, position) => total + position.profit,
        0
    );

    const profitPercentage = euroTotalInvested > 0
        ? (profitLoss / euroTotalInvested) * 100
        : 0;

    // Calculate invested amount and current value for each category.

    const categoryData = Object.entries(
        portfolio.reduce((categories, position) => {
            const category = position.category;

            if (!categories[category]) {
                categories[category] = {
                    investedAmount: 0,
                    currentValue: 0
                };
            }

            categories[category].investedAmount += position.investedAmount;

            if (position.currency === 'EUR') {
                categories[category].currentValue += position.currentValue;
            }

            return categories;
        }, {})
    ).map(([category, values]) => ({
        name: category,
        label: categoryLabels[category] || categoryLabels.OTHER,
        investedAmount: values.investedAmount,
        currentValue: values.currentValue,
        percentage: totalInvested > 0
            ? (values.investedAmount / totalInvested) * 100
            : 0,
        currentPercentage: currentValue > 0
            ? (values.currentValue / currentValue) * 100
            : 0,
        color: categoryColors[category] || categoryColors.OTHER
    }));

    async function openAddTrade() {
        setLoadingAccounts(true);
        setError('');
        setTradeError('');

        try {
            const [accountsData, investmentsData] = await Promise.all([
                accountsService.getAll(),
                investmentsService.getAll()
            ]);

            setAccounts(accountsData);
            setInvestments(investmentsData);
            setShowAddTrade(true);
        } catch (error) {
            setError(error.message || 'Unable to load data for the trade.');
        } finally {
            setLoadingAccounts(false);
        }
    }

    async function handleSaveTrade(tradeData) {
        try {
            setTradeError('');
            setSavingTrade(true);

            await tradesService.create(tradeData);

            setShowAddTrade(false);
            setTradeError('');

            await loadPositions();
        } catch (error) {
            setTradeError(
                error.message || 'An error occurred while saving the trade.'
            );
        } finally {
            setSavingTrade(false);
        }
    }

    function closeTradeForm() {
        if (savingTrade) return;

        setShowAddTrade(false);
        setTradeError('');
    }

    return (
        <div className="investments-page">
            <div className="investments-header">
                <h1>Investments</h1>

                <div className="investments-actions">
                    <button
                        className="investments-history-button"
                        onClick={() => navigate('/trades')}
                    >
                        Trade History
                    </button>

                    <button
                        className="investments-add-button"
                        onClick={() => navigate('/investments/catalog')}
                    >
                        Investment Catalog
                    </button>
                </div>
            </div>

            {error && (
                <p className="investment-error">{error}</p>
            )}

            {loadingPositions ? (
                <p>Loading investment positions...</p>
            ) : (
                <>
                    <div className="investment-summary">
                        <div className="investment-summary-card">
                            <div className="investment-summary-card-top">
                                <span>Current Value (EUR positions)</span>

                                <div className="investment-summary-icon current-value-icon">
                                    <Landmark size={20} strokeWidth={2} />
                                </div>
                            </div>

                            <h2>{formatCurrency(currentValue)}</h2>
                        </div>

                        <div className="investment-summary-card">
                            <div className="investment-summary-card-top">
                                <span>Total Invested</span>

                                <div className="investment-summary-icon invested-icon">
                                    <Wallet size={20} strokeWidth={2} />
                                </div>
                            </div>

                            <h2>{formatCurrency(totalInvested)}</h2>
                        </div>

                        <div className="investment-summary-card">
                            <div className="investment-summary-card-top">
                                <span>Profit / Loss (EUR positions)</span>

                                <div className="investment-summary-icon profit-icon">
                                    <TrendingUp size={20} strokeWidth={2} />
                                </div>
                            </div>

                            <h2 className={profitLoss >= 0 ? 'positive' : 'negative'}>
                                {profitLoss >= 0 ? '+' : ''}
                                {formatCurrency(profitLoss)}
                            </h2>

                            <span className={profitPercentage >= 0 ? 'positive' : 'negative'}>
                                {profitPercentage >= 0 ? '+' : ''}
                                {profitPercentage.toFixed(2)}%
                            </span>
                        </div>
                    </div>

                    <div className="investment-allocation-section">
                        <div className="investment-section-header">
                            <h2>Portfolio Allocation</h2>
                            <span>Distribution by category</span>
                        </div>

                        <div className="investment-allocation-grid">

                            {/* Current Value - Left */}

                            <div className="investment-allocation-panel">
                                <h3>Current Value</h3>

                                <div className="investment-allocation-content">
                                    <div className="investment-pie-chart-container">
                                        <div className="investment-pie-chart">
                                            {categoryData.length > 0 ? (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={categoryData}
                                                            dataKey="currentValue"
                                                            nameKey="name"
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius="62%"
                                                            outerRadius="100%"
                                                            stroke="none"
                                                            isAnimationActive={false}
                                                        >
                                                            {categoryData.map(category => (
                                                                <Cell
                                                                    key={category.name}
                                                                    fill={category.color}
                                                                />
                                                            ))}
                                                        </Pie>
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="investment-pie-empty" />
                                            )}

                                            <div className="investment-pie-center">
                                                <span>Current Value</span>
                                                <strong>{formatCurrency(currentValue)}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="investment-category-list">
                                        {categoryData.map(category => (
                                            <div
                                                className="investment-category-item"
                                                key={category.name}
                                            >
                                                <div className="investment-category-name">
                                                    <span
                                                        className="investment-category-color"
                                                        style={{ backgroundColor: category.color }}
                                                    />
                                                    <span>{category.label}</span>
                                                </div>

                                                <div className="investment-category-values">
                                                    <span>{category.currentPercentage.toFixed(1)}%</span>
                                                    <strong>
                                                        {formatCurrency(category.currentValue)}
                                                    </strong>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Invested Amount - Right */}

                            <div className="investment-allocation-panel">
                                <h3>Invested Amount</h3>

                                <div className="investment-allocation-content">
                                    <div className="investment-pie-chart-container">
                                        <div className="investment-pie-chart">
                                            {categoryData.length > 0 ? (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={categoryData}
                                                            dataKey="investedAmount"
                                                            nameKey="name"
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius="62%"
                                                            outerRadius="100%"
                                                            stroke="none"
                                                            isAnimationActive={false}
                                                        >
                                                            {categoryData.map(category => (
                                                                <Cell
                                                                    key={category.name}
                                                                    fill={category.color}
                                                                />
                                                            ))}
                                                        </Pie>
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="investment-pie-empty" />
                                            )}

                                            <div className="investment-pie-center">
                                                <span>Total Invested</span>
                                                <strong>{formatCurrency(totalInvested)}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="investment-category-list">
                                        {categoryData.map(category => (
                                            <div
                                                className="investment-category-item"
                                                key={category.name}
                                            >
                                                <div className="investment-category-name">
                                                    <span
                                                        className="investment-category-color"
                                                        style={{ backgroundColor: category.color }}
                                                    />
                                                    <span>{category.label}</span>
                                                </div>

                                                <div className="investment-category-values">
                                                    <span>{category.percentage.toFixed(1)}%</span>
                                                    <strong>
                                                        {formatCurrency(category.investedAmount)}
                                                    </strong>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="investment-list-section">
                        <div className="investment-section-header">
                            <div className="investment-section-title">
                                <h2>Your Investments</h2>
                                <span>{portfolio.length} positions</span>
                            </div>

                            <button
                                className="investments-trade-button"
                                type="button"
                                onClick={openAddTrade}
                                disabled={loadingAccounts}
                            >
                                {loadingAccounts ? 'Loading...' : 'Buy / Sell'}
                            </button>
                        </div>

                        <div className="investment-table-container">
                            <table className="investment-table">
                                <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Current Unit Price</th>
                                    <th>Current Value</th>
                                    <th>Invested Amount</th>
                                    <th>Profit (%)</th>
                                    <th>Profit (€)</th>
                                </tr>
                                </thead>

                                <tbody>
                                {portfolio.map(position => {
                                    const categoryColor =
                                        categoryColors[position.category] ||
                                        categoryColors.OTHER;

                                    return (
                                        <tr key={position.id}>
                                            <td className="investment-name">
                                                {position.investmentName}
                                            </td>

                                            <td>
                                                    <span
                                                        className="investment-type"
                                                        style={{
                                                            backgroundColor: `color-mix(in srgb, ${categoryColor} 12%, transparent)`,
                                                            color: categoryColor
                                                        }}
                                                    >
                                                        {categoryLabels[position.category] ||
                                                            categoryLabels.OTHER}
                                                    </span>
                                            </td>

                                            <td>{position.quantity}</td>

                                            <td>
                                                {position.currentUnitPrice !== null
                                                    ? formatCurrency(
                                                        position.currentUnitPrice,
                                                        position.currency,
                                                        6
                                                    )
                                                    : '—'}
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    position.currentValue,
                                                    position.currency
                                                )}
                                            </td>

                                            <td>
                                                {formatCurrency(position.investedAmount)}
                                            </td>

                                            <td className={
                                                    position.profitPercentage === null
                                                        ? ''
                                                        : position.profitPercentage >= 0
                                                            ? 'positive'
                                                            : 'negative'
                                                }>
                                                {position.profitPercentage !== null
                                                    ? `${position.profitPercentage >= 0 ? '+' : ''}${position.profitPercentage.toFixed(2)}%`
                                                    : '—'}
                                            </td>

                                            <td className={
                                                    position.profit === null
                                                        ? ''
                                                        : position.profit >= 0
                                                            ? 'positive'
                                                            : 'negative'
                                                }>
                                                {position.profit !== null
                                                    ? `${position.profit >= 0 ? '+' : ''}${formatCurrency(position.profit)}`
                                                    : '—'}
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>

                            {portfolio.length === 0 && (
                                <p>No investment positions yet.</p>
                            )}
                        </div>
                    </div>
                </>
            )}

            {showAddTrade && (
                <AddTrade
                    investments={investments}
                    accounts={accounts}
                    onCancel={closeTradeForm}
                    onSave={handleSaveTrade}
                    loading={savingTrade}
                    error={tradeError}
                />
            )}
        </div>
    );
}

export default Investments;