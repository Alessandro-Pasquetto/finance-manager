import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Trash2,
    ArrowDownLeft,
    ArrowUpRight
} from 'lucide-react';

import { accountsService } from '../../services/accountsService';
import { transactionsService } from '../../services/transactionsService';
import { transfersService } from '../../services/transfersService';
import AddTransaction from './AddTransaction';
import './Transactions.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

const transactionTypes = [
    { value: 'INCOME', label: 'Income', types: ['INCOME'] },
    { value: 'EXPENSE', label: 'Expense', types: ['EXPENSE'] },
    { value: 'TRANSFER', label: 'Transfer', types: ['TRANSFER_IN', 'TRANSFER_OUT'] },
    { value: 'BUY', label: 'Buy', types: ['BUY'] },
    { value: 'SELL', label: 'Sell', types: ['SELL'] }
];

const positiveTypes = ['INCOME', 'TRANSFER_IN', 'SELL'];

function formatCurrency(amount) {
    return currencyFormatter.format(amount);
}

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB');
}

function formatTransactionType(type) {
    const labels = {
        INCOME: 'Income',
        EXPENSE: 'Expense',
        TRANSFER_IN: 'Transfer In',
        TRANSFER_OUT: 'Transfer Out',
        BUY: 'Buy',
        SELL: 'Sell'
    };

    return labels[type] ?? type;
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
    const [selectedTypes, setSelectedTypes] = useState(
        transactionTypes.map(item => item.value)
    );
    const [account, setAccount] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [deletingTransactionId, setDeletingTransactionId] = useState(null);
    const [showAddTransaction, setShowAddTransaction] = useState(false);
    const [savingTransaction, setSavingTransaction] = useState(false);
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        async function fetchData() {
            try {
                const [transactionsData, accountsData] = await Promise.all([
                    transactionsService.getAll(),
                    accountsService.getAll()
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

    async function handleCreateSuccess(createdTransactions) {
        setActionError('');

        const newTransactions = Array.isArray(createdTransactions)
            ? createdTransactions
            : [createdTransactions];

        setTransactions(previous =>
            [...previous, ...newTransactions].sort((a, b) => {
                const dateComparison = b.date.localeCompare(a.date);

                if (dateComparison !== 0) {
                    return dateComparison;
                }

                return b.createdAt.localeCompare(a.createdAt);
            })
        );

        setShowAddTransaction(false);
        setSaveError('');

        try {
            const updatedAccounts = await accountsService.getAll();
            setAccounts(updatedAccounts);
        } catch {
            setActionError(
                'Transaction created, but unable to refresh account balances.'
            );
        }
    }

    async function handleCreateTransaction(formData) {
        try {
            setSaveError('');
            setSavingTransaction(true);

            let createdTransactions;

            if (formData.type === 'TRANSFER') {
                const transferRequest = {
                    sourceAccountId: Number(formData.accountId),
                    destinationAccountId: Number(formData.destinationAccountId),
                    amount: Number(formData.amount),
                    description: formData.description,
                    date: formData.date
                };

                createdTransactions = await transfersService.create(transferRequest);
            } else {
                createdTransactions = await transactionsService.create(
                    Number(formData.accountId),
                    {
                        amount: Number(formData.amount),
                        type: formData.type,
                        description: formData.description,
                        category: formData.category,
                        date: formData.date
                    }
                );
            }

            await handleCreateSuccess(createdTransactions);

        } catch (error) {
            setSaveError(error.message || 'Unable to create transaction.');
        } finally {
            setSavingTransaction(false);
        }
    }

    async function handleDeleteTransaction(transaction) {
        const isTransfer = ['TRANSFER_IN', 'TRANSFER_OUT'].includes(transaction.type);

        const confirmed = window.confirm(
            isTransfer
                ? 'Are you sure you want to delete this transfer?'
                : 'Are you sure you want to delete this transaction?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionError('');
            setDeletingTransactionId(transaction.id);

            if (isTransfer) {
                await transfersService.delete(transaction.id);
            } else {
                await transactionsService.delete(transaction.id);
            }

            const [updatedTransactions, updatedAccounts] = await Promise.all([
                transactionsService.getAll(),
                accountsService.getAll()
            ]);

            setTransactions(updatedTransactions);
            setAccounts(updatedAccounts);
        } catch (error) {
            setActionError(error.message || 'Unable to delete transaction.');
        } finally {
            setDeletingTransactionId(null);
        }
    }

    function handleTypeChange(type) {
        setSelectedTypes(previous =>
            previous.includes(type)
                ? previous.filter(item => item !== type)
                : [...previous, type]
        );
    }

    function handleAllTypesChange(checked) {
        setSelectedTypes(
            checked ? transactionTypes.map(item => item.value) : []
        );
    }

    const dateCutoff = getDateCutoff(dateRange);

    const filteredTransactions = transactions.filter(transaction => {
        const accountName = accounts.find(
            item => item.id === transaction.accountId
        )?.name ?? '';

        const searchTerm = search.toLowerCase();

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchTerm) ||
            (transaction.category ?? '').toLowerCase().includes(searchTerm) ||
            accountName.toLowerCase().includes(searchTerm);

        const transactionDate = new Date(`${transaction.date}T00:00:00`);

        const matchesDate =
            !dateCutoff || transactionDate >= dateCutoff;

        const matchesType = transactionTypes
            .filter(item => selectedTypes.includes(item.value))
            .some(item => item.types.includes(transaction.type));

        const matchesAccount =
            account === 'ALL' || String(transaction.accountId) === account;

        return matchesSearch && matchesDate && matchesType && matchesAccount;
    });

    const totalMoneyIn = filteredTransactions
        .filter(transaction =>
            ['INCOME', 'TRANSFER_IN', 'SELL'].includes(transaction.type)
        )
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const totalMoneyOut = filteredTransactions
        .filter(transaction =>
            ['EXPENSE', 'TRANSFER_OUT', 'BUY'].includes(transaction.type)
        )
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    if (loading) {
        return <div className="transactions-page">Loading transactions...</div>;
    }

    if (error) {
        return (
            <div className="transactions-page">
                <p className="error-message">{error}</p>
            </div>
        );
    }

    return (
        <div className="transactions-page">
            <div className="transactions-header">
                <div>
                    <h1>Transactions</h1>
                    <p>Manage and track your financial transactions.</p>
                </div>

                <div className="transactions-header-actions">
                    <Link
                        to="/scheduled-transactions"
                        className="scheduled-transactions-button"
                    >
                        Scheduled Transactions
                    </Link>

                    <button
                        className="add-transaction-button"
                        onClick={() => setShowAddTransaction(true)}
                    >
                        <span>+</span>
                        Add Transaction
                    </button>
                </div>
            </div>

            <div className="transactions-summary">
                <div className="summary-card">
                    <div className="summary-card-heading">
                        <span>Money In</span>

                        <div className="transactions-summary-icon income-icon">
                            <ArrowDownLeft size={20} strokeWidth={2} />
                        </div>
                    </div>

                    <h2 className="income-amount">
                        {formatCurrency(totalMoneyIn)}
                    </h2>
                </div>

                <div className="summary-card">
                    <div className="summary-card-heading">
                        <span>Money Out</span>

                        <div className="transactions-summary-icon expense-icon">
                            <ArrowUpRight size={20} strokeWidth={2} />
                        </div>
                    </div>

                    <h2 className="expense-amount">
                        {formatCurrency(totalMoneyOut)}
                    </h2>
                </div>
            </div>

            <p className="transactions-summary-description">
                Summary based on the transactions matching the filters below.
            </p>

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

                <div className="transaction-type-filters">
                    <label>
                        <input
                            type="checkbox"
                            checked={selectedTypes.length === transactionTypes.length}
                            onChange={event => handleAllTypesChange(event.target.checked)}
                        />
                        <span>All</span>
                    </label>

                    {transactionTypes.map(item => (
                        <label key={item.value}>
                            <input
                                type="checkbox"
                                checked={selectedTypes.includes(item.value)}
                                onChange={() => handleTypeChange(item.value)}
                            />
                            <span>{item.label}</span>
                        </label>
                    ))}
                </div>

                {actionError && (
                    <p className="error-message">{actionError}</p>
                )}

                <div className="transactions-table-wrapper">
                    <table className="transactions-table">
                        <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Type</th>
                            <th>Account</th>
                            <th>Amount</th>
                            <th></th>
                        </tr>
                        </thead>

                        <tbody>
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(transaction => {
                                const accountName = accounts.find(
                                    item => item.id === transaction.accountId
                                )?.name ?? 'Unknown Account';

                                const isDeleting = deletingTransactionId === transaction.id;
                                const isTransfer = ['TRANSFER_IN', 'TRANSFER_OUT'].includes(transaction.type);

                                return (
                                    <tr key={transaction.id}>
                                        <td>{formatDate(transaction.date)}</td>

                                        <td className="transaction-description">
                                            {transaction.description}
                                        </td>

                                        <td>{transaction.category}</td>

                                        <td>
                                            <span className={`transaction-type ${transaction.type.toLowerCase()}`}>
                                                {formatTransactionType(transaction.type)}
                                            </span>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/accounts/${transaction.accountId}`}
                                                className="transaction-account-link"
                                            >
                                                {accountName}
                                            </Link>
                                        </td>

                                        <td className={`transaction-amount ${positiveTypes.includes(transaction.type) ? 'positive' : 'negative'}`}>
                                            {positiveTypes.includes(transaction.type) ? '+' : '-'}
                                            {formatCurrency(Number(transaction.amount))}
                                        </td>

                                        <td className="transaction-actions">
                                            {['INCOME', 'EXPENSE', 'TRANSFER_IN', 'TRANSFER_OUT'].includes(transaction.type) && (
                                                <button
                                                    type="button"
                                                    className="delete-transaction-button"
                                                    onClick={() => handleDeleteTransaction(transaction)}
                                                    disabled={deletingTransactionId !== null}
                                                    title={
                                                        isDeleting
                                                            ? 'Deleting...'
                                                            : isTransfer
                                                                ? 'Delete transfer'
                                                                : 'Delete transaction'
                                                    }
                                                    aria-label={
                                                        isDeleting
                                                            ? 'Deleting...'
                                                            : isTransfer
                                                                ? 'Delete transfer'
                                                                : 'Delete transaction'
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="7">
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
                    onCancel={() => {
                        if (!savingTransaction) {
                            setShowAddTransaction(false);
                            setSaveError('');
                        }
                    }}
                    onSave={handleCreateTransaction}
                    loading={savingTransaction}
                    error={saveError}
                />
            )}
        </div>
    );
}

export default Transactions;