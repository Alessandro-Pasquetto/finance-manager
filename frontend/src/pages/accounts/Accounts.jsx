import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Wallet, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import AddAccount from './AddAccount';
import { accountsService } from '../../services/accountsService';
import './Accounts.css';

const COLORS = [
    '#2563eb',
    '#16a34a',
    '#f97316',
    '#9333ea',
    '#0891b2',
    '#e11d48',
    '#ca8a04',
    '#4f46e5',
    '#0d9488',
    '#c026d3'
];

function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [showAddAccount, setShowAddAccount] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        async function fetchAccounts() {
            try {
                const data = await accountsService.getAll();
                setAccounts(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchAccounts();
    }, []);

    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance),
        0
    );

    function formatCurrency(value) {
        return value.toLocaleString('en-IE', {
            style: 'currency',
            currency: 'EUR'
        });
    }

    async function handleAddAccount(newAccount) {
        try {
            setSaveError('');
            setSaving(true);

            const createdAccount = await accountsService.create(newAccount);

            setAccounts(prev => [...prev, createdAccount]);
            setShowAddAccount(false);
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setSaving(false);
        }
    }

    function handleCloseModal() {
        if (saving) return;

        setShowAddAccount(false);
        setSaveError('');
    }

    function renderPercentageLabel({
                                       cx,
                                       cy,
                                       midAngle,
                                       innerRadius,
                                       outerRadius,
                                       percent
                                   }) {
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) / 2;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        return (
            <text
                x={x}
                y={y}
                fill="#ffffff"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={13}
                fontWeight={600}
            >
                {(percent * 100).toFixed(0)}%
            </text>
        );
    }

    if (loading) {
        return <div className="accounts-page">Loading accounts...</div>;
    }

    return (
        <div className="accounts-page">
            <div className="accounts-header">
                <h1>Accounts</h1>
                <p>Manage your bank accounts and balances.</p>
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <section className="distribution-card">
                <h2>Balance Distribution</h2>

                <div className="distribution-total">
                    <span>Total Balance</span>
                    <h3>{formatCurrency(totalBalance)}</h3>
                </div>

                {accounts.length > 0 && (
                    <div className="distribution-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={accounts}
                                    dataKey="balance"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={85}
                                    innerRadius={48}
                                    stroke="none"
                                    isAnimationActive={false}
                                >
                                    {accounts.map((account, index) => (
                                        <Cell
                                            key={account.id}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="distribution-legend">
                            {accounts.map((account, index) => (
                                <div className="legend-item" key={account.id}>
                                    <span
                                        className="legend-color"
                                        style={{
                                            backgroundColor: COLORS[index % COLORS.length]
                                        }}
                                    />

                                    <div className="legend-info">
                                        <span>{account.name}</span>
                                        <strong>
                                            {totalBalance > 0
                                                ? ((Number(account.balance) / totalBalance) * 100).toFixed(1)
                                                : '0.0'}%
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <section className="accounts-list-section">
                <div className="accounts-list-header">
                    <h2>Your Accounts</h2>

                    <button
                        className="add-account-button"
                        onClick={() => {
                            setSaveError('');
                            setShowAddAccount(true);
                        }}
                    >
                        <Plus size={18} />
                        Add Account
                    </button>
                </div>

                <div className="accounts-list">
                    {accounts.map(account => (
                        <Link
                            key={account.id}
                            to={`/accounts/${account.id}`}
                            className="account-card"
                        >
                            <div className="account-icon">
                                <Wallet size={24} />
                            </div>

                            <div className="account-info">
                                <h3>{account.name}</h3>
                                <span>{account.bank}</span>
                                <span className="account-iban">
                                    {account.iban}
                                </span>
                            </div>

                            <div className="account-balance">
                                <span>Current Balance</span>
                                <h3>{formatCurrency(Number(account.balance))}</h3>
                            </div>

                            <ChevronRight className="account-arrow" size={20} />
                        </Link>
                    ))}

                    {accounts.length === 0 && (
                        <p>No accounts found. Add your first account!</p>
                    )}
                </div>
            </section>

            {showAddAccount && (
                <AddAccount
                    onClose={handleCloseModal}
                    onSave={handleAddAccount}
                    error={saveError}
                    saving={saving}
                />
            )}
        </div>
    );
}

export default Accounts;