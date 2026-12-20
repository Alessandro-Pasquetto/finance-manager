import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { accountService } from '../../services/accountService';
import { transactionService } from '../../services/transactionService';
import AddTransaction from './AddTransaction';
import './Transactions.css';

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
    date.setHours(0, 0, 0, 0);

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
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState('ALL');
    const [type, setType] = useState('ALL');
    const [account, setAccount] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [deletingTransactionId, setDeletingTransactionId] = useState(null);
    const [showAddTransaction, setShowAddTransaction] = useState(false);

    useEffect(() => {
        async function fetchData() {
            try {
                const [transactionsData, accountsData] = await Promise.all([
                    transactionService.getTransactions(),
                    accountService.getAccounts()
                ]);

                setTransactions(transactionsData);
                setAccounts(accountsData);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    async function refreshTransactions() {
        const updatedTransactions = await transactionService.getTransactions();
        setTransactions(updatedTransactions);
        setShowAddTransaction(false);
    }

    async function handleDeleteTransaction(transactionId) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this transaction?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionError('');
            setDeletingTransactionId(transactionId);

            await transactionService.deleteTransaction(transactionId);

            setTransactions(previous =>
                previous.filter(transaction => transaction.id !== transactionId)
            );
        } catch (error) {
            setActionError(error.message || 'Unable to delete transaction.');
        } finally {
            setDeletingTransactionId(null);
        }
    }

    const dateCutoff = getDateCutoff(dateRange);

    const filteredTransactions = transactions.filter(transaction => {
        const accountName = accounts.find(
            item => item.id === transaction.accountId
        )?.name ?? '';

        const matchesSearch =
            transaction.description.toLowerCase().includes(search.toLowerCase()) ||
            transaction.category.toLowerCase().includes(search.toLowerCase()) ||
            accountName.toLowerCase().includes(search.toLowerCase());

        const transactionDate = new Date(`${transaction.date}T00:00:00`);

        const matchesDate =
            !dateCutoff || transactionDate >= dateCutoff;

        const matchesType =
            type === 'ALL' || transaction.type === type;

        const matchesAccount =
            account === 'ALL' || String(transaction.accountId) === account;

        return matchesSearch && matchesDate && matchesType && matchesAccount;
    });

    const income = filteredTransactions
        .filter(transaction => transaction.type === 'INCOME')
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const expenses = filteredTransactions
        .filter(transaction => transaction.type === 'EXPENSE')
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    if (loading) {
        return <div className="transactions-page">Loading transactions...</div>;
    }

    if (error) {
        return <div className="transactions-page">{error}</div>;
    }

    return (
        <div className="transactions-page">
            <div className="transactions-header">
                <div>
                    <h1>Transactions</h1>
                    <p>Manage and track your income and expenses.</p>
                </div>
                <button
                    className="add-transaction-button"
                    onClick={() => setShowAddTransaction(true)}
                >
                    <span>+</span>
                    Add Transaction
                </button>
            </div>

            <div className="transactions-summary">
                <div className="summary-card">
                    <span>Total Income</span>
                    <h2 className="income-amount">
                        {formatCurrency(income)}
                    </h2>
                </div>
                <div className="summary-card">
                    <span>Total Expenses</span>
                    <h2 className="expense-amount">
                        {formatCurrency(expenses)}
                    </h2>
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
                        {accounts.map(item => (
                            <option key={item.id} value={String(item.id)}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                {actionError && (
                    <p className="transaction-action-error">{actionError}</p>
                )}

                <div className="transactions-table-wrapper">
                    <table className="transactions-table">
                        <thead>
                        <tr>
                            <th>Amount</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Account</th>
                            <th>Date</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(transaction => {
                                const accountName = accounts.find(
                                    item => item.id === transaction.accountId
                                )?.name ?? 'Unknown Account';

                                const isDeleting =
                                    deletingTransactionId === transaction.id;

                                return (
                                    <tr key={transaction.id}>
                                        <td className={`transaction-amount ${transaction.type.toLowerCase()}`}>
                                            {transaction.type === 'INCOME' ? '+' : '-'}
                                            {formatCurrency(Number(transaction.amount))}
                                        </td>
                                        <td className="transaction-description">
                                            {transaction.description}
                                        </td>
                                        <td>{transaction.category}</td>
                                        <td>{accountName}</td>
                                        <td>{formatDate(transaction.date)}</td>
                                        <td className="transaction-actions">
                                            <button
                                                type="button"
                                                className="delete-transaction-button"
                                                onClick={() => handleDeleteTransaction(transaction.id)}
                                                disabled={deletingTransactionId !== null}
                                                title={isDeleting ? 'Deleting...' : 'Delete transaction'}
                                                aria-label={isDeleting ? 'Deleting transaction' : 'Delete transaction'}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="6">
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

            {showAddTransaction && (
                <AddTransaction
                    accounts={accounts}
                    onClose={() => setShowAddTransaction(false)}
                    onSuccess={refreshTransactions}
                />
            )}
        </div>
    );
}

export default Transactions;