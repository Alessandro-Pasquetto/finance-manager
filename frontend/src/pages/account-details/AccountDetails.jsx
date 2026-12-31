import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Copy, Check, Trash2 } from 'lucide-react';
import { accountsService } from '../../services/accountsService';
import { transactionsService } from '../../services/transactionsService';
import './AccountDetails.css';

const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR'
});

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
});

const chartDateFormatter = new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: 'short'
});

const periods = [
    { label: '1M', value: '1' },
    { label: '3M', value: '3' },
    { label: '6M', value: '6' },
    { label: '1Y', value: '12' },
    { label: 'ALL', value: 'all' }
];

function formatCurrency(value) {
    return currencyFormatter.format(Number(value) || 0);
}

function formatDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return dateFormatter.format(date);
}

function formatChartDate(value) {
    return chartDateFormatter.format(value);
}

function unwrapResponse(response) {
    return response?.data ?? response;
}

function isPositiveTransaction(type) {
    return ['INCOME', 'TRANSFER_IN', 'SELL'].includes(type);
}

function isNegativeTransaction(type) {
    return ['EXPENSE', 'TRANSFER_OUT', 'BUY'].includes(type);
}

function getTransactionDirection(type) {
    if (isPositiveTransaction(type)) return 'money-in';
    if (isNegativeTransaction(type)) return 'money-out';
    return '';
}

function getTransactionEffect(transaction) {
    const amount = Math.abs(Number(transaction.amount) || 0);

    if (isPositiveTransaction(transaction.type)) return amount;
    if (isNegativeTransaction(transaction.type)) return -amount;

    return 0;
}

function getTransactionDate(transaction) {
    const date = new Date(transaction.date);
    return Number.isNaN(date.getTime()) ? null : date;
}

function getPeriodStart(period) {
    if (period === 'all') return null;

    const months = Number(period);
    const date = new Date();
    const day = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() - months);

    const lastDay = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    ).getDate();

    date.setDate(Math.min(day, lastDay));
    date.setHours(0, 0, 0, 0);

    return date;
}

function buildBalanceHistory(account, transactions, period) {
    const currentBalance = Number(account.balance) || 0;

    const sortedTransactions = [...transactions]
        .filter(transaction => getTransactionDate(transaction))
        .sort((a, b) => getTransactionDate(a) - getTransactionDate(b));

    const totalMovement = sortedTransactions.reduce(
        (total, transaction) => total + getTransactionEffect(transaction),
        0
    );

    const initialBalance = account.initialBalance != null
        ? Number(account.initialBalance)
        : currentBalance - totalMovement;

    const history = [];
    let balance = initialBalance;

    if (sortedTransactions.length > 0) {
        const firstDate = getTransactionDate(sortedTransactions[0]);
        const initialDate = new Date(firstDate);
        initialDate.setDate(initialDate.getDate() - 1);

        history.push({
            date: initialDate,
            balance
        });
    } else {
        return [{
            date: new Date(),
            balance: currentBalance
        }];
    }

    sortedTransactions.forEach(transaction => {
        balance += getTransactionEffect(transaction);

        history.push({
            date: getTransactionDate(transaction),
            balance
        });
    });

    const lastTransactionDate = getTransactionDate(
        sortedTransactions[sortedTransactions.length - 1]
    );

    if (lastTransactionDate < new Date()) {
        history.push({
            date: new Date(),
            balance: currentBalance
        });
    }

    const periodStart = getPeriodStart(period);

    if (!periodStart) return history;

    const previousPoints = history.filter(
        point => point.date < periodStart
    );

    const visiblePoints = history.filter(
        point => point.date >= periodStart
    );

    const startingBalance = previousPoints.length > 0
        ? previousPoints[previousPoints.length - 1].balance
        : initialBalance;

    return [
        {
            date: periodStart,
            balance: startingBalance
        },
        ...visiblePoints
    ];
}

function buildChart(points) {
    const width = 700;
    const height = 250;
    const padding = 12;

    const values = points.map(point => point.balance);

    let minValue = Math.min(...values);
    let maxValue = Math.max(...values);

    if (minValue === maxValue) {
        const offset = Math.max(Math.abs(minValue) * 0.05, 1);
        minValue -= offset;
        maxValue += offset;
    }

    const range = maxValue - minValue;
    const verticalPadding = range * 0.15;

    minValue -= verticalPadding;
    maxValue += verticalPadding;

    const finalRange = maxValue - minValue;

    const chartPoints = points.map((point, index) => {
        const x = points.length === 1
            ? width / 2
            : (index / (points.length - 1)) * width;

        const y = height - padding -
            ((point.balance - minValue) / finalRange) *
            (height - padding * 2);

        return {
            ...point,
            x,
            y
        };
    });

    const linePath = chartPoints
        .map((point, index) =>
            `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
        )
        .join(' ');

    const areaPath = chartPoints.length > 0
        ? `${linePath} L ${width} ${height} L 0 ${height} Z`
        : '';

    return {
        width,
        height,
        chartPoints,
        linePath,
        areaPath
    };
}

function AccountDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [period, setPeriod] = useState('6');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [ibanCopied, setIbanCopied] = useState(false);
    const [deleting, setDeleting] = useState(false);

    async function handleCopyIban() {
        try {
            await navigator.clipboard.writeText(account.iban);
            setIbanCopied(true);

            setTimeout(() => {
                setIbanCopied(false);
            }, 2000);
        } catch (error) {
            console.error('Unable to copy IBAN:', error);
        }
    }

    async function handleDeleteAccount() {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${account.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setDeleteError('');

            await accountsService.delete(id);

            navigate('/accounts');
        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                'Unable to delete account.'
            );
            setDeleting(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadAccountDetails() {
            try {
                setLoading(true);
                setLoadError('');

                const [accountResponse, transactionsResponse] = await Promise.all([
                    accountsService.getById(id),
                    transactionsService.getByAccountId(id)
                ]);

                if (ignore) return;

                const accountData = unwrapResponse(accountResponse);
                const transactionsData = unwrapResponse(transactionsResponse);

                setAccount(accountData);
                setTransactions(
                    Array.isArray(transactionsData)
                        ? transactionsData
                        : transactionsData?.content ??
                        transactionsData?.transactions ??
                        []
                );
            } catch (err) {
                if (!ignore) {
                    setLoadError(
                        err.response?.data?.message ||
                        'Unable to load account details.'
                    );
                }
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        loadAccountDetails();

        return () => {
            ignore = true;
        };
    }, [id]);

    const statistics = useMemo(() => {
        const moneyIn = transactions
            .filter(transaction => isPositiveTransaction(transaction.type))
            .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

        const moneyOut = transactions
            .filter(transaction => isNegativeTransaction(transaction.type))
            .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

        return {
            moneyIn,
            moneyOut,
            transactionCount: transactions.length
        };
    }, [transactions]);

    const chartData = useMemo(() => {
        if (!account) return [];
        return buildBalanceHistory(account, transactions, period);
    }, [account, transactions, period]);

    const chart = useMemo(() => {
        if (chartData.length === 0) return null;
        return buildChart(chartData);
    }, [chartData]);

    if (loading) {
        return (
            <div className="account-details-loading">
                <div className="loading-spinner"></div>
                <p>Loading account details...</p>
            </div>
        );
    }

    if (loadError && !account) {
        return (
            <div className="account-details-error">
                <p className="error-message">{loadError}</p>
                <Link to="/accounts" className="back-link">
                    Back to accounts
                </Link>
            </div>
        );
    }

    if (!account) {
        return (
            <div className="account-details-error">
                <p>Account not found.</p>
                <Link to="/accounts" className="back-link">
                    Back to accounts
                </Link>
            </div>
        );
    }

    return (
        <div className="account-details-page">
            <div className="account-details-header">
                <div className="account-header-content">
                    <Link to="/accounts" className="back-link">
                        <span>←</span> Back to accounts
                    </Link>

                    <div className="account-title-row">
                        <div>
                            <h1>{account.name}</h1>
                            <p className="account-subtitle">
                                {account.bank || 'Bank account'}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="delete-account-button"
                            onClick={handleDeleteAccount}
                            disabled={deleting}
                            title="Delete account"
                            aria-label="Delete account"
                        >
                            <Trash2 size={19} />
                        </button>
                    </div>
                </div>
            </div>

            {deleteError && (
                <div className="account-delete-error">
                    <p className="error-message">{deleteError}</p>
                </div>
            )}

            <section className="account-balance-card">
                <div className="balance-info">
                    <div className="balance-card-label">
                        Current Balance
                    </div>
                    <div className="account-current-balance">
                        {formatCurrency(account.balance)}
                    </div>
                </div>

                <div className="balance-info">
                    <div className="balance-card-label">
                        Bank
                    </div>
                    <div className="balance-detail">
                        {account.bank || 'Not specified'}
                    </div>
                </div>

                <div className="balance-info">
                    <div className="balance-card-label">
                        IBAN
                    </div>

                    <div className="balance-iban">
                        <span className="balance-detail">
                            {account.iban || 'Not specified'}
                        </span>

                        {account.iban && (
                            <button
                                type="button"
                                className="copy-iban-button"
                                onClick={handleCopyIban}
                                title="Copy IBAN"
                                aria-label="Copy IBAN"
                            >
                                {ibanCopied
                                    ? <Check size={16} />
                                    : <Copy size={16} />
                                }
                            </button>
                        )}
                    </div>
                </div>
            </section>

            <section className="account-chart-card">
                <div className="account-section-header">
                    <div>
                        <h2>Balance History</h2>
                        <p>How your account balance has changed over time</p>
                    </div>

                    <div className="account-periods">
                        {periods.map(item => (
                            <button
                                key={item.value}
                                type="button"
                                className={period === item.value ? 'active' : ''}
                                onClick={() => setPeriod(item.value)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="account-chart">
                    {chart && (
                        <svg
                            viewBox={`0 0 ${chart.width} ${chart.height}`}
                            preserveAspectRatio="xMidYMid meet"
                            role="img"
                            aria-label="Account balance history chart"
                        >
                            <defs>
                                <linearGradient
                                    id="balance-chart-gradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="var(--primary-color)"
                                        stopOpacity="0.22"
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="var(--primary-color)"
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                            </defs>

                            {[0, 1, 2, 3].map(line => {
                                const y = (line / 3) * chart.height;

                                return (
                                    <line
                                        key={line}
                                        x1="0"
                                        y1={y}
                                        x2={chart.width}
                                        y2={y}
                                        className="chart-grid-line"
                                    />
                                );
                            })}

                            <path
                                d={chart.areaPath}
                                className="chart-area"
                            />

                            <path
                                d={chart.linePath}
                                className="chart-line"
                            />

                            {chart.chartPoints.map((point, index) => (
                                <circle
                                    key={index}
                                    cx={point.x}
                                    cy={point.y}
                                    r="4"
                                    className="chart-point"
                                >
                                    <title>
                                        {formatDate(point.date)}: {formatCurrency(point.balance)}
                                    </title>
                                </circle>
                            ))}
                        </svg>
                    )}
                </div>

                <div className="chart-dates">
                    <span>{formatChartDate(chartData[0].date)}</span>
                    <span>{formatChartDate(chartData[chartData.length - 1].date)}</span>
                </div>
            </section>

            <section className="account-stats">
                <div className="account-stat-card">
                    <div className="stat-label">Money In</div>
                    <div className="stat-value money-in">
                        +{formatCurrency(statistics.moneyIn)}
                    </div>
                </div>

                <div className="account-stat-card">
                    <div className="stat-label">Money Out</div>
                    <div className="stat-value money-out">
                        -{formatCurrency(statistics.moneyOut)}
                    </div>
                </div>

                <div className="account-stat-card">
                    <div className="stat-label">Transactions</div>
                    <div className="stat-value">
                        {statistics.transactionCount}
                    </div>
                </div>
            </section>

            <section className="account-transactions-section">
                <div className="account-section-header">
                    <div>
                        <h2>Recent Transactions</h2>
                        <p>Transactions associated with this account</p>
                    </div>

                    <Link to="/transactions" className="view-all-link">
                        View all
                    </Link>
                </div>

                {transactions.length === 0 ? (
                    <div className="account-empty-state">
                        <p>No transactions yet.</p>
                    </div>
                ) : (
                    <div className="account-transactions-list">
                        {[...transactions]
                            .sort((a, b) => {
                                const dateComparison = b.date.localeCompare(a.date);
                                if (dateComparison !== 0) return dateComparison;
                                return (b.createdAt || '').localeCompare(a.createdAt || '');
                            })
                            .slice(0, 10)
                            .map(transaction => (
                                <div
                                    className="account-transaction"
                                    key={transaction.id}
                                >
                                    <div className="transaction-main">
                                        <div className={`transaction-icon ${transaction.type?.toLowerCase()} ${getTransactionDirection(transaction.type)}`}>
                                            {isPositiveTransaction(transaction.type) ? '+' : '−'}
                                        </div>

                                        <div className="transaction-description">
                                            <strong>
                                                {transaction.description || transaction.category || 'Transaction'}
                                            </strong>
                                            <span>
                                                {formatDate(transaction.date)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className={`transaction-amount ${transaction.type?.toLowerCase()} ${getTransactionDirection(transaction.type)}`}>
                                        {isPositiveTransaction(transaction.type) ? '+' : '-'}
                                        {formatCurrency(transaction.amount)}
                                    </div>
                                </div>
                            ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default AccountDetails;