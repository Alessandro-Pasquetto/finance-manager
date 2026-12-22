import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountsService } from '../../services/accountsService';
import AddTrade from './AddTrade';
import './Investments.css';

const investments = [
    { id: 1, name: 'Apple Inc.', category: 'Stocks', quantity: 10, investedAmount: 2500, currentValue: 2800 },
    { id: 2, name: 'Microsoft', category: 'Stocks', quantity: 5, investedAmount: 1500, currentValue: 1600 },
    { id: 3, name: 'Vanguard FTSE All-World', category: 'ETFs', quantity: 30, investedAmount: 6000, currentValue: 6500 },
    { id: 4, name: 'iShares MSCI World', category: 'ETFs', quantity: 20, investedAmount: 3000, currentValue: 3150 },
    { id: 5, name: 'BTP Italia', category: 'Bonds', quantity: 4, investedAmount: 4000, currentValue: 4050 },
    { id: 6, name: 'Bitcoin', category: 'Cryptocurrencies', quantity: 0.05, investedAmount: 2000, currentValue: 1800 },
    { id: 7, name: 'Gold', category: 'Commodities', quantity: 10, investedAmount: 1000, currentValue: 1100 },
    { id: 8, name: 'Fondo pensione', category: 'Pension Funds', quantity: 1, investedAmount: 5000, currentValue: 5200 }
];

const categoryColors = {
    Stocks: 'var(--category-stock)',
    ETFs: 'var(--category-etf)',
    Bonds: 'var(--category-bond)',
    'Mutual Funds': 'var(--category-mutual-fund)',
    Cryptocurrencies: 'var(--category-crypto)',
    Commodities: 'var(--category-commodity)',
    'Real Estate': 'var(--category-real-estate)',
    'Pension Funds': 'var(--category-pension-fund)',
    Other: 'var(--category-other)'
};

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

function formatCurrency(value) {
    return currencyFormatter.format(value);
}

function Investments() {
    const navigate = useNavigate();
    const [accounts, setAccounts] = useState([]);
    const [showAddTrade, setShowAddTrade] = useState(false);
    const [loadingAccounts, setLoadingAccounts] = useState(false);
    const [accountError, setAccountError] = useState('');

    const totalInvested = investments.reduce(
        (total, investment) => total + investment.investedAmount, 0
    );

    const currentValue = investments.reduce(
        (total, investment) => total + investment.currentValue, 0
    );

    const profitLoss = currentValue - totalInvested;
    const profitPercentage = totalInvested > 0
        ? (profitLoss / totalInvested) * 100
        : 0;

    const categoryData = Object.entries(
        investments.reduce((categories, investment) => {
            categories[investment.category] =
                (categories[investment.category] || 0) + investment.investedAmount;
            return categories;
        }, {})
    ).map(([name, amount]) => ({
        name,
        amount,
        percentage: totalInvested > 0 ? (amount / totalInvested) * 100 : 0,
        color: categoryColors[name] || categoryColors.Other
    }));

    let currentAngle = 0;

    const pieGradient = categoryData.map(category => {
        const startAngle = currentAngle;
        currentAngle += category.percentage * 3.6;
        return `${category.color} ${startAngle}deg ${currentAngle}deg`;
    }).join(', ');

    async function openAddTrade() {
        setLoadingAccounts(true);
        setAccountError('');

        try {
            const data = await accountsService.getAll();
            setAccounts(data);
            setShowAddTrade(true);
        } catch (error) {
            setAccountError(error.message || 'Unable to load bank accounts.');
        } finally {
            setLoadingAccounts(false);
        }
    }

    async function handleTradeSuccess() {
        setShowAddTrade(false);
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

            <div className="investment-summary">
                <div className="investment-summary-card">
                    <span>Current Value</span>
                    <h2>{formatCurrency(currentValue)}</h2>
                </div>
                <div className="investment-summary-card">
                    <span>Total Invested</span>
                    <h2>{formatCurrency(totalInvested)}</h2>
                </div>
                <div className="investment-summary-card">
                    <span>Total Profit / Loss</span>
                    <h2 className={profitLoss >= 0 ? 'positive' : 'negative'}>
                        {profitLoss >= 0 ? '+' : ''}{formatCurrency(profitLoss)}
                    </h2>
                    <span className={profitPercentage >= 0 ? 'positive' : 'negative'}>
                        {profitPercentage >= 0 ? '+' : ''}{profitPercentage.toFixed(2)}%
                    </span>
                </div>
            </div>

            <div className="investment-allocation-section">
                <div className="investment-section-header">
                    <h2>Portfolio Allocation</h2>
                    <span>By invested amount</span>
                </div>
                <div className="investment-allocation-content">
                    <div className="investment-pie-chart-container">
                        <div
                            className="investment-pie-chart"
                            style={{ background: `conic-gradient(${pieGradient})` }}
                            role="img"
                            aria-label="Portfolio allocation by investment category"
                        >
                            <div className="investment-pie-center">
                                <span>Total Invested</span>
                                <strong>{formatCurrency(totalInvested)}</strong>
                            </div>
                        </div>
                    </div>
                    <div className="investment-category-list">
                        {categoryData.map(category => (
                            <div className="investment-category-item" key={category.name}>
                                <div className="investment-category-name">
                                    <span
                                        className="investment-category-color"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    <span>{category.name}</span>
                                </div>
                                <div className="investment-category-values">
                                    <span>{category.percentage.toFixed(1)}%</span>
                                    <strong>{formatCurrency(category.amount)}</strong>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="investment-list-section">
                <div className="investment-section-header">
                    <div className="investment-section-title">
                        <h2>Your Investments</h2>
                        <span>{investments.length} investments</span>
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

                {accountError && (
                    <p className="investment-error">{accountError}</p>
                )}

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
                        {investments.map(investment => {
                            const profit =
                                investment.currentValue - investment.investedAmount;

                            const profitPercentage =
                                investment.investedAmount > 0
                                    ? (profit / investment.investedAmount) * 100
                                    : 0;

                            const currentUnitPrice =
                                investment.quantity > 0
                                    ? investment.currentValue / investment.quantity
                                    : 0;

                            const categoryColor =
                                categoryColors[investment.category] || categoryColors.Other;

                            return (
                                <tr key={investment.id}>
                                    <td className="investment-name">
                                        {investment.name}
                                    </td>
                                    <td>
                                        <span
                                            className="investment-type"
                                            style={{
                                                backgroundColor: `color-mix(in srgb, ${categoryColor} 12%, transparent)`,
                                                color: categoryColor
                                            }}
                                        >
                                            {investment.category}
                                        </span>
                                    </td>
                                    <td>{investment.quantity}</td>
                                    <td>{currentUnitPrice.toFixed(2)}</td>
                                    <td>{formatCurrency(investment.currentValue)}</td>
                                    <td>{formatCurrency(investment.investedAmount)}</td>
                                    <td className={profitPercentage >= 0 ? 'positive' : 'negative'}>
                                        {profitPercentage >= 0 ? '+' : ''}
                                        {profitPercentage.toFixed(2)}%
                                    </td>
                                    <td className={profit >= 0 ? 'positive' : 'negative'}>
                                        {profit >= 0 ? '+' : ''}
                                        {formatCurrency(profit)}
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAddTrade && (
                <AddTrade
                    investments={investments}
                    accounts={accounts}
                    onCancel={() => setShowAddTrade(false)}
                    onSuccess={handleTradeSuccess}
                />
            )}
        </div>
    );
}

export default Investments;