
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import './AccountDetails.css';

const account = {
    name: 'Main Account',
    bank: 'Intesa Sanpaolo',
    iban: 'IT60 X054 2811 1010 0000 0123 456',
    balance: 8450.75
};

const transactions = [
    { id: 1, description: 'Monthly Salary', category: 'Income', date: '18 Dec 2026', amount: 2500, type: 'income' },
    { id: 2, description: 'Grocery Shopping', category: 'Food', date: '17 Dec 2026', amount: -85.40, type: 'expense' },
    { id: 3, description: 'Electricity Bill', category: 'Utilities', date: '15 Dec 2026', amount: -72.50, type: 'expense' },
    { id: 4, description: 'Online Payment', category: 'Shopping', date: '12 Dec 2026', amount: -120, type: 'expense' },
    { id: 5, description: 'Transfer', category: 'Income', date: '10 Dec 2026', amount: 350, type: 'income' }
];

const history = [6200, 6800, 6500, 7100, 6900, 7600, 7300, 8100, 7900, 8450];

const formatCurrency = (value) =>
    new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency: 'EUR'
    }).format(value);

function AccountDetails() {
    const { id } = useParams();
    const [period, setPeriod] = useState('6M');

    const points = history.map((value, index) => {
        const x = (index / (history.length - 1)) * 600;
        const y = 150 - ((value - 6000) / 3000) * 120;
        return `${x},${y}`;
    }).join(' ');

    const income = transactions
        .filter(transaction => transaction.type === 'income')
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = transactions
        .filter(transaction => transaction.type === 'expense')
        .reduce((total, transaction) => total + Math.abs(transaction.amount), 0);

    return (
        <div className="account-details">
            <div className="account-details-header">
                <div>
                    <span className="account-breadcrumb">ACCOUNTS / ACCOUNT DETAILS</span>
                    <h1>{account.name}</h1>
                    <p>{account.bank} · {account.iban}</p>
                </div>
                <button className="account-edit-button">Edit account</button>
            </div>

            <div className="account-balance-card">
                <div>
                    <span className="account-card-label">Current balance</span>
                    <h2>{formatCurrency(account.balance)}</h2>
                    <span className="account-positive">+8.4% this month</span>
                </div>
                <div className="account-balance-icon">€</div>
            </div>

            <div className="account-stats">
                <div className="account-stat-card">
                    <span>Total income</span>
                    <strong className="income-color">+{formatCurrency(income)}</strong>
                    <small>This period</small>
                </div>
                <div className="account-stat-card">
                    <span>Total expenses</span>
                    <strong className="expense-color">-{formatCurrency(expenses)}</strong>
                    <small>This period</small>
                </div>
            </div>

            <section className="account-section">
                <div className="account-section-header">
                    <div>
                        <h2>Balance history</h2>
                        <p>Track how your account balance changes over time.</p>
                    </div>
                    <div className="account-periods">
                        {['1M', '3M', '6M', '1Y', 'ALL'].map(value => (
                            <button
                                key={value}
                                className={period === value ? 'active' : ''}
                                onClick={() => setPeriod(value)}
                            >
                                {value}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="account-chart">
                    <div className="chart-values">
                        <span>€9,000</span>
                        <span>€8,000</span>
                        <span>€7,000</span>
                        <span>€6,000</span>
                    </div>
                    <svg viewBox="0 0 600 170" preserveAspectRatio="none">
                        {[30, 70, 110, 150].map(y => (
                            <line key={y} x1="0" y1={y} x2="600" y2={y} className="chart-grid-line" />
                        ))}
                        <polyline points={points} className="chart-line" />
                    </svg>
                </div>
                <div className="chart-dates">
                    <span>Jun 2026</span>
                    <span>Aug 2026</span>
                    <span>Oct 2026</span>
                    <span>Dec 2026</span>
                </div>
            </section>

            <section className="account-section">
                <div className="account-section-header">
                    <div>
                        <h2>Recent transactions</h2>
                        <p>Latest movements on this account.</p>
                    </div>
                </div>
                <div className="account-transactions">
                    {transactions.map(transaction => (
                        <div className="account-transaction" key={transaction.id}>
                            <div className="transaction-description">
                                <div className={`transaction-icon ${transaction.type}`}>
                                    {transaction.type === 'income' ? '+' : '−'}
                                </div>
                                <div>
                                    <strong>{transaction.description}</strong>
                                    <span>{transaction.category} · {transaction.date}</span>
                                </div>
                            </div>
                            <strong className={transaction.type === 'income' ? 'income-color' : 'expense-color'}>
                                {transaction.amount > 0 ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
                            </strong>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default AccountDetails;
