import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeft,
    CalendarClock,
    Plus,
    Pause,
    Play,
    Pencil,
    Trash2
} from 'lucide-react';

import { accountsService } from '../../services/accountsService';
import ScheduledTransactionForm from './ScheduledTransactionForm';
import { scheduledTransactionsService } from '../../services/scheduledTransactionsService';
import './ScheduledTransactions.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
});

const formatDate = (date) => {
    if (!date) return '—';

    return dateFormatter.format(
        new Date(`${date}T00:00:00`)
    );
};

const formatFrequency = (frequency) => {
    const frequencies = {
        DAILY: 'Daily',
        WEEKLY: 'Weekly',
        MONTHLY: 'Monthly',
        YEARLY: 'Yearly'
    };

    return frequencies[frequency] ?? frequency;
};

const formatType = (type) => {
    const types = {
        INCOME: 'Income',
        EXPENSE: 'Expense',
        TRANSFER_OUT: 'Transfer'
    };

    return types[type] ?? type;
};

const getErrorMessage = (error) => {
    return error?.response?.data?.message
        ?? error?.response?.data?.error
        ?? error?.message
        ?? 'An unexpected error occurred. Please try again.';
};

function ScheduledTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [filter, setFilter] = useState('ALL');
    const [showModal, setShowModal] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingAccounts, setLoadingAccounts] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [processingId, setProcessingId] = useState(null);

    const loadTransactions = useCallback(async () => {
        try {
            setError('');

            const response = await scheduledTransactionsService.getAll();

            setTransactions(
                Array.isArray(response)
                    ? response
                    : response?.data ?? []
            );
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTransactions();
    }, [loadTransactions]);

    const activeTransactions = transactions.filter(
        transaction => transaction.status === 'ACTIVE'
    );

    const totalIncome = activeTransactions
        .filter(transaction => transaction.type === 'INCOME')
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    const totalExpenses = activeTransactions
        .filter(transaction => transaction.type === 'EXPENSE')
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    const filteredTransactions = transactions
        .filter(transaction => {
            if (filter === 'ALL') return true;

            if (filter === 'TRANSFER') {
                return transaction.type === 'TRANSFER_OUT';
            }

            return transaction.type === filter;
        })
        .sort(
            (a, b) =>
                new Date(a.nextExecutionDate) -
                new Date(b.nextExecutionDate)
        );

    const handleOpenAddModal = async () => {
        setEditingTransaction(null);
        setActionError('');
        setLoadingAccounts(true);

        try {
            const response = await accountsService.getAll();

            setAccounts(Array.isArray(response) ? response : []);
            setShowModal(true);
        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setLoadingAccounts(false);
        }
    };

    const handleOpenEditModal = async (transaction) => {
        setEditingTransaction(transaction);
        setActionError('');
        setLoadingAccounts(true);

        try {
            const response = await accountsService.getAll();

            setAccounts(Array.isArray(response) ? response : []);
            setShowModal(true);
        } catch (error) {
            setActionError(getErrorMessage(error));
            setEditingTransaction(null);
        } finally {
            setLoadingAccounts(false);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingTransaction(null);
        setActionError('');
    };

    const handleSaveTransaction = async (formData) => {
        try {
            setActionError('');
            setSaving(true);

            let savedTransaction;

            if (editingTransaction) {
                savedTransaction = await scheduledTransactionsService.update(
                    editingTransaction.id,
                    formData
                );
            } else {
                savedTransaction = await scheduledTransactionsService.create(
                    formData
                );
            }

            setTransactions(previous => {
                if (editingTransaction) {
                    return previous.map(transaction =>
                        transaction.id === savedTransaction.id
                            ? savedTransaction
                            : transaction
                    );
                }

                return [...previous, savedTransaction];
            });

            setShowModal(false);
            setEditingTransaction(null);
            setActionError('');

        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (transaction) => {
        try {
            setActionError('');
            setProcessingId(transaction.id);

            const newStatus = transaction.status === 'ACTIVE'
                ? 'PAUSED'
                : 'ACTIVE';

            const updatedTransaction =
                await scheduledTransactionsService.updateStatus(
                    transaction.id,
                    newStatus
                );

            setTransactions(previous =>
                previous.map(item =>
                    item.id === updatedTransaction.id
                        ? updatedTransaction
                        : item
                )
            );

        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this scheduled transaction?'
        );

        if (!confirmed) return;

        try {
            setActionError('');
            setProcessingId(id);

            await scheduledTransactionsService.delete(id);

            setTransactions(previous =>
                previous.filter(transaction => transaction.id !== id)
            );
        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="scheduled-transactions-page">

            {/* Header */}

            <div className="scheduled-transactions-header">
                <div>
                    <h1>Scheduled Transactions</h1>
                    <p>
                        Manage your recurring income, expenses and transfers.
                    </p>
                </div>

                <div className="scheduled-transactions-actions">
                    <Link
                        to="/transactions"
                        className="scheduled-back-button"
                    >
                        <ArrowLeft size={16} />
                        Transactions
                    </Link>

                    <button
                        className="scheduled-add-button"
                        onClick={handleOpenAddModal}
                        disabled={loading || loadingAccounts}
                    >
                        <Plus size={16} />
                        Add Scheduled Transaction
                    </button>
                </div>
            </div>

            {/* Errors */}

            {error && (
                <div className="scheduled-error">
                    <p className="error-message">{error}</p>
                    <button onClick={loadTransactions}>
                        Retry
                    </button>
                </div>
            )}

            {actionError && !showModal && (
                <p className="error-message">{actionError}</p>
            )}

            {/* Summary */}

            <div className="scheduled-summary">

                <div className="scheduled-summary-card">
                    <div className="scheduled-summary-top">
                        <span>Scheduled Income</span>

                        <div className="scheduled-summary-icon income-icon">
                            <ArrowDownLeft size={20} />
                        </div>
                    </div>

                    <h2 className="positive">
                        {currencyFormatter.format(totalIncome)}
                    </h2>

                    <span>Active recurring income</span>
                </div>

                <div className="scheduled-summary-card">
                    <div className="scheduled-summary-top">
                        <span>Scheduled Expenses</span>

                        <div className="scheduled-summary-icon expense-icon">
                            <ArrowUpRight size={20} />
                        </div>
                    </div>

                    <h2 className="negative">
                        {currencyFormatter.format(totalExpenses)}
                    </h2>

                    <span>Active recurring expenses</span>
                </div>

                <div className="scheduled-summary-card">
                    <div className="scheduled-summary-top">
                        <span>Active Schedules</span>

                        <div className="scheduled-summary-icon active-icon">
                            <CalendarClock size={20} />
                        </div>
                    </div>

                    <h2>{activeTransactions.length}</h2>

                    <span>
                        {transactions.length - activeTransactions.length} paused
                        {' '}schedule(s)
                    </span>
                </div>

            </div>

            {/* Scheduled Transactions List */}

            <div className="scheduled-list-section">

                <div className="scheduled-section-header">
                    <div>
                        <h2>Scheduled Transactions</h2>
                        <span>All your recurring transactions</span>
                    </div>

                    <div className="scheduled-filters">
                        <button
                            className={filter === 'ALL' ? 'active' : ''}
                            onClick={() => setFilter('ALL')}
                        >
                            All
                        </button>

                        <button
                            className={filter === 'INCOME' ? 'active' : ''}
                            onClick={() => setFilter('INCOME')}
                        >
                            Income
                        </button>

                        <button
                            className={filter === 'EXPENSE' ? 'active' : ''}
                            onClick={() => setFilter('EXPENSE')}
                        >
                            Expenses
                        </button>

                        <button
                            className={filter === 'TRANSFER' ? 'active' : ''}
                            onClick={() => setFilter('TRANSFER')}
                        >
                            Transfers
                        </button>
                    </div>
                </div>

                <div className="scheduled-table-container">
                    <table className="scheduled-table">

                        <thead>
                        <tr>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Type</th>
                            <th>Account</th>
                            <th>Destination Account</th>
                            <th>Amount</th>
                            <th>Frequency</th>
                            <th>Start Date</th>
                            <th>Next Execution</th>
                            <th>End Date</th>
                            <th>Status</th>
                            <th></th>
                        </tr>
                        </thead>

                        <tbody>

                        {loading && (
                            <tr>
                                <td
                                    colSpan="12"
                                    className="scheduled-empty"
                                >
                                    Loading scheduled transactions...
                                </td>
                            </tr>
                        )}

                        {!loading && filteredTransactions.map(transaction => (
                            <tr key={transaction.id}>

                                <td>
                                    <div className="scheduled-description">
                                        <div
                                            className={`scheduled-type-icon ${
                                                transaction.type === 'INCOME'
                                                    ? 'income'
                                                    : transaction.type === 'EXPENSE'
                                                        ? 'expense'
                                                        : 'transfer'
                                            }`}
                                        >
                                            {transaction.type === 'INCOME' ? (
                                                <ArrowDownLeft size={17} />
                                            ) : transaction.type === 'EXPENSE' ? (
                                                <ArrowUpRight size={17} />
                                            ) : (
                                                <ArrowLeft size={17} />
                                            )}
                                        </div>

                                        <span>{transaction.description}</span>
                                    </div>
                                </td>

                                <td>
                                    {transaction.category ?? '—'}
                                </td>

                                <td>
                                    {formatType(transaction.type)}
                                </td>

                                <td>
                                    {transaction.accountName}
                                </td>

                                <td>
                                    {transaction.type === 'TRANSFER_OUT'
                                        ? transaction.destinationAccountName ?? '—'
                                        : '—'
                                    }
                                </td>

                                <td>
                                    <span
                                        className={
                                            transaction.type === 'INCOME'
                                                ? 'positive'
                                                : transaction.type === 'EXPENSE'
                                                    ? 'negative'
                                                    : ''
                                        }
                                    >
                                        {transaction.type === 'INCOME'
                                            ? '+'
                                            : transaction.type === 'EXPENSE'
                                                ? '-'
                                                : ''
                                        }

                                        {currencyFormatter.format(
                                            Number(transaction.amount)
                                        )}
                                    </span>
                                </td>

                                <td>
                                    {formatFrequency(transaction.frequency)}
                                </td>

                                <td>
                                    {formatDate(transaction.startDate)}
                                </td>

                                <td>
                                    {formatDate(transaction.nextExecutionDate)}
                                </td>

                                <td>
                                    {transaction.endDate
                                        ? formatDate(transaction.endDate)
                                        : 'Never'
                                    }
                                </td>

                                <td>
                                    <span
                                        className={`scheduled-status ${
                                            transaction.status === 'ACTIVE'
                                                ? 'status-active'
                                                : 'status-paused'
                                        }`}
                                    >
                                        {transaction.status === 'ACTIVE'
                                            ? 'Active'
                                            : 'Paused'
                                        }
                                    </span>
                                </td>

                                <td>
                                    <div className="scheduled-row-actions">

                                        <button
                                            className="scheduled-action-button"
                                            title="Edit"
                                            onClick={() =>
                                                handleOpenEditModal(transaction)
                                            }
                                            disabled={
                                                processingId === transaction.id ||
                                                loadingAccounts ||
                                                saving
                                            }
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            className="scheduled-action-button"
                                            title={
                                                transaction.status === 'ACTIVE'
                                                    ? 'Pause'
                                                    : 'Activate'
                                            }
                                            onClick={() =>
                                                handleToggleActive(transaction)
                                            }
                                            disabled={processingId === transaction.id}
                                        >
                                            {transaction.status === 'ACTIVE'
                                                ? <Pause size={16} />
                                                : <Play size={16} />
                                            }
                                        </button>

                                        <button
                                            className="scheduled-action-button delete"
                                            title="Delete"
                                            onClick={() =>
                                                handleDelete(transaction.id)
                                            }
                                            disabled={processingId === transaction.id}
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>
                                </td>

                            </tr>
                        ))}

                        {!loading && filteredTransactions.length === 0 && (
                            <tr>
                                <td
                                    colSpan="12"
                                    className="scheduled-empty"
                                >
                                    No scheduled transactions found.
                                </td>
                            </tr>
                        )}

                        </tbody>

                    </table>
                </div>

            </div>

            {/* Add / Edit Scheduled Transaction */}

            {showModal && (
                <ScheduledTransactionForm
                    key={editingTransaction?.id ?? 'new'}
                    transaction={editingTransaction}
                    accounts={accounts}
                    loadingAccounts={loadingAccounts}
                    saving={saving}
                    error={actionError}
                    onSave={handleSaveTransaction}
                    onCancel={handleCloseModal}
                />
            )}

        </div>
    );
}

export default ScheduledTransactions;