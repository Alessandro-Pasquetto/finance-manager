import { useState } from 'react';
import './Transactions.css';

const transactions = [
    {
        id: 1,
        description: 'Salary',
        category: 'Salary',
        account: 'Main Account',
        date: '2026-12-18',
        amount: 2000,
        type: 'INCOME'
    },
    {
        id: 2,
        description: 'Grocery Shopping',
        category: 'Food & Groceries',
        account: 'Main Account',
        date: '2026-12-17',
        amount: -85.50,
        type: 'EXPENSE'
    },
    {
        id: 3,
        description: 'Netflix',
        category: 'Subscriptions',
        account: 'Main Account',
        date: '2026-12-15',
        amount: -15.99,
        type: 'EXPENSE'
    },
    {
        id: 4,
        description: 'Freelance Work',
        category: 'Other Income',
        account: 'Savings Account',
        date: '2026-12-12',
        amount: 450,
        type: 'INCOME'
    },
    {
        id: 5,
        description: 'Restaurant',
        category: 'Food & Groceries',
        account: 'Main Account',
        date: '2026-12-10',
        amount: -42,
        type: 'EXPENSE'
    },
    {
        id: 6,
        description: 'Electricity Bill',
        category: 'Utilities',
        account: 'Secondary Account',
        date: '2026-12-08',
        amount: -95.50,
        type: 'EXPENSE'
    }
];

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

function formatCurrency(amount) {
    return currencyFormatter.format(amount);
}

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB');
}

function getDateCutoff(filter) {
    const date = new Date();

    switch (filter) {
        case 'LAST_DAY':
            date.setDate(date.getDate() - 1);
            break;
        case 'LAST_WEEK':
            date.setDate(date.getDate() - 7);
            break;
        case 'LAST_MONTH':
            date.setMonth(date.getMonth() - 1);
            break;
        case 'LAST_6_MONTHS':
            date.setMonth(date.getMonth() - 6);
            break;
        case 'LAST_YEAR':
            date.setFullYear(date.getFullYear() - 1);
            break;
        default:
            return null;
    }

    return date;
}

function Transactions() {
    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState('ALL');
    const [type, setType] = useState('ALL');
    const [account, setAccount] = useState('ALL');

    const dateCutoff = getDateCutoff(dateRange);

    const filteredTransactions = transactions.filter(transaction => {
        const matchesSearch =
            transaction.description.toLowerCase().includes(search.toLowerCase()) ||
            transaction.category.toLowerCase().includes(search.toLowerCase()) ||
            transaction.account.toLowerCase().includes(search.toLowerCase());

        const matchesDate = !dateCutoff ||
            new Date(`${transaction.date}T00:00:00`) >= dateCutoff;

        const matchesType =
            type === 'ALL' || transaction.type === type;

        const matchesAccount =
            account === 'ALL' || transaction.account === account;

        return matchesSearch && matchesDate && matchesType && matchesAccount;
    });

    const income = filteredTransactions
        .filter(transaction => transaction.type === 'INCOME')
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = filteredTransactions
        .filter(transaction => transaction.type === 'EXPENSE')
        .reduce((total, transaction) => total + Math.abs(transaction.amount), 0);

    return (
        <div className="transactions-page">
            <div className="transactions-header">
                <div>
                    <h1>Transactions</h1>
                    <p>Manage and track your income and expenses.</p>
                </div>
                <button className="add-transaction-button">
                    <span>+</span>
                    Add Transaction
                </button>
            </div>

            <div className="transactions-summary">
                <div className="summary-card">
                    <span>Total Income</span>
                    <h2 className="income-amount">{formatCurrency(income)}</h2>
                </div>
                <div className="summary-card">
                    <span>Total Expenses</span>
                    <h2 className="expense-amount">{formatCurrency(expenses)}</h2>
                </div>
            </div>

            <section className="transactions-section">
                <div className="transactions-section-header">
                    <h2>All Transactions</h2>
                </div>

                <div className="transactions-filters">
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <select
                        value={dateRange}
                        onChange={event => setDateRange(event.target.value)}
                    >
                        <option value="ALL">All Time</option>
                        <option value="LAST_DAY">Last Day</option>
                        <option value="LAST_WEEK">Last Week</option>
                        <option value="LAST_MONTH">Last Month</option>
                        <option value="LAST_6_MONTHS">Last 6 Months</option>
                        <option value="LAST_YEAR">Last Year</option>
                    </select>

                    <select
                        value={type}
                        onChange={event => setType(event.target.value)}
                    >
                        <option value="ALL">All Types</option>
                        <option value="INCOME">Income</option>
                        <option value="EXPENSE">Expense</option>
                    </select>

                    <select
                        value={account}
                        onChange={event => setAccount(event.target.value)}
                    >
                        <option value="ALL">All Accounts</option>
                        <option value="Main Account">Main Account</option>
                        <option value="Savings Account">Savings Account</option>
                        <option value="Secondary Account">Secondary Account</option>
                    </select>
                </div>

                <div className="transactions-table-wrapper">
                    <table className="transactions-table">
                        <thead>
                        <tr>
                            <th>Amount</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Account</th>
                            <th>Date</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(transaction => (
                                <tr key={transaction.id}>
                                    <td className={`transaction-amount ${transaction.type.toLowerCase()}`}>
                                        {transaction.type === 'INCOME' ? '+' : '-'}
                                        {formatCurrency(Math.abs(transaction.amount))}
                                    </td>
                                    <td className="transaction-description">
                                        {transaction.description}
                                    </td>
                                    <td>{transaction.category}</td>
                                    <td>{transaction.account}</td>
                                    <td>{formatDate(transaction.date)}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5">
                                    <p className="no-transactions">
                                        No transactions found.
                                    </p>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default Transactions;