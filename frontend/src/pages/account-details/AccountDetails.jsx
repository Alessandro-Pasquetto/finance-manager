
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { accountService } from '../../services/accountService';
import { transactionService } from '../../services/transactionService';
import './AccountDetails.css';

const formatCurrency = (value) =>
    new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency: 'EUR'
    }).format(value);

const formatDate = (date) =>
    new Intl.DateTimeFormat('it-IT', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }).format(new Date(`${date}T00:00:00`));

function AccountDetails() {
    const { id } = useParams();
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;

        async function loadAccountDetails() {
            try {
                setLoading(true);
                setError('');

                const [accountData, transactionData] = await Promise.all([
                    accountService.getAccount(id),
                    transactionService.getTransactions(id)
                ]);

                if (!ignore) {
                    setAccount(accountData);
                    setTransactions(transactionData);
                }
            } catch (error) {
                if (!ignore) {
                    setError(error.message);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadAccountDetails();

        return () => {
            ignore = true;
        };
    }, [id]);

    if (loading) {
        return <p>Loading account details...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!account) {
        return <p>Account not found.</p>;
    }

    const income = transactions
        .filter(transaction => transaction.type === 'INCOME')
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = transactions
        .filter(transaction => transaction.type === 'EXPENSE')
        .reduce((total, transaction) => total + transaction.amount, 0);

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
                </div>
                <div className="account-balance-icon">€</div>
            </div>

            <div className="account-stats">
                <div className="account-stat-card">
                    <span>Total income</span>
                    <strong className="income-color">
                        +{formatCurrency(income)}
                    </strong>
                    <small>All transactions</small>
                </div>
                <div className="account-stat-card">
                    <span>Total expenses</span>
                    <strong className="expense-color">
                        -{formatCurrency(expenses)}
                    </strong>
                    <small>All transactions</small>
                </div>
            </div>

            <section className="account-section">
                <div className="account-section-header">
                    <div>
                        <h2>Transactions</h2>
                        <p>All transactions for this account.</p>
                    </div>
                </div>

                <div className="account-transactions">
                    {transactions.map(transaction => (
                        <div className="account-transaction" key={transaction.id}>
                            <div className="transaction-description">
                                <div className={`transaction-icon ${transaction.type.toLowerCase()}`}>
                                    {transaction.type === 'INCOME' ? '+' : '−'}
                                </div>
                                <div>
                                    <strong>{transaction.description}</strong>
                                    <span>
                                        {transaction.category} · {formatDate(transaction.date)}
                                    </span>
                                </div>
                            </div>
                            <strong className={transaction.type === 'INCOME' ? 'income-color' : 'expense-color'}>
                                {transaction.type === 'INCOME' ? '+' : '-'}
                                {formatCurrency(transaction.amount)}
                            </strong>
                        </div>
                    ))}

                    {transactions.length === 0 && (
                        <p>No transactions found for this account.</p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default AccountDetails;