import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Wallet,
    ChartNoAxesCombined,
    ArrowDownLeft,
    ArrowUpRight,
    Landmark
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

import { accountsService } from '../../services/accountsService';
import { transactionsService } from '../../services/transactionsService';
import { positionsService } from '../../services/positionsService';
import './Dashboard.css';

const formatCurrency = value =>
    `€ ${Number(value ?? 0).toLocaleString('it-IT', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

function getMonthlyData(transactions) {
    const today = new Date();
    const monthlyData = [];

    for (let i = 11; i >= 0; i--) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        monthlyData.push({
            year: date.getFullYear(),
            monthNumber: date.getMonth(),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
            income: 0,
            expenses: 0
        });
    }

    transactions.forEach(transaction => {
        if (!transaction.date) {
            return;
        }

        const [year, month] = transaction.date
            .substring(0, 10)
            .split('-')
            .map(Number);

        const monthData = monthlyData.find(item =>
            item.year === year &&
            item.monthNumber === month - 1
        );

        if (!monthData) {
            return;
        }

        const amount = Number(transaction.amount);

        if (transaction.type === 'INCOME') {
            monthData.income += amount;
        } else if (transaction.type === 'EXPENSE') {
            monthData.expenses += amount;
        }
    });

    return monthlyData;
}

function Dashboard() {
    const [totalBalance, setTotalBalance] = useState(0);
    const [totalInvestmentValue, setTotalInvestmentValue] = useState(0);
    const [monthlyData, setMonthlyData] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchDashboardData() {
            try {
                const [
                    accountsResponse,
                    transactionsResponse,
                    positionsResponse
                ] = await Promise.all([
                    accountsService.getAll(),
                    transactionsService.getAll(),
                    positionsService.getAll()
                ]);

                const accounts = accountsResponse.data ?? accountsResponse;
                const transactions = transactionsResponse.data ?? transactionsResponse;
                const positions = positionsResponse.data ?? positionsResponse;

                const balance = accounts.reduce(
                    (total, account) => total + Number(account.balance),
                    0
                );

                const investmentValue = positions.reduce(
                    (total, position) =>
                        total +
                        Number(position.quantity) *
                        Number(position.currentUnitPrice ?? 0),
                    0
                );

                setTotalBalance(balance);
                setTotalInvestmentValue(investmentValue);
                setMonthlyData(getMonthlyData(transactions));
            } catch (error) {
                setError(error.message || 'Unable to load dashboard data.');
            } finally {
                setLoading(false);
            }
        }

        fetchDashboardData();
    }, []);

    const totalAssets = totalBalance + totalInvestmentValue;
    const currentMonthData = monthlyData[monthlyData.length - 1];

    const summaryCards = [
        {
            title: 'Total Assets',
            value: totalAssets,
            icon: ChartNoAxesCombined,
            className: 'assets-card'
        },
        {
            title: 'Total Balance',
            value: totalBalance,
            icon: Wallet,
            className: 'balance-card',
            link: '/accounts'
        },
        {
            title: 'Investments',
            value: totalInvestmentValue,
            icon: Landmark,
            className: 'investments-card',
            link: '/investments'
        },
        {
            title: 'Income This Month',
            value: currentMonthData?.income ?? 0,
            icon: ArrowDownLeft,
            className: 'income-card'
        },
        {
            title: 'Expenses This Month',
            value: currentMonthData?.expenses ?? 0,
            icon: ArrowUpRight,
            className: 'expenses-card'
        }
    ];

    function renderSummaryCard(card) {
        const Icon = card.icon;

        return (
            <>
                <div className="summary-card-top">
                    <span className="summary-card-title">
                        {card.title}
                    </span>

                    <div className={`summary-card-icon ${card.className}`}>
                        <Icon size={20} strokeWidth={2} />
                    </div>
                </div>

                <p className="summary-card-value">
                    {formatCurrency(card.value)}
                </p>
            </>
        );
    }

    if (loading) {
        return (
            <div className="dashboard-page">
                Loading dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-page">
                <p className="dashboard-error">{error}</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of your financial situation</p>
                </div>
            </header>

            <section className="dashboard-section">
                <h2 className="dashboard-section-title">
                    Financial Overview
                </h2>

                <div className="dashboard-summary dashboard-financial-summary">
                    {summaryCards.slice(0, 3).map(card => (
                        card.link ? (
                            <Link
                                key={card.title}
                                to={card.link}
                                className="summary-card summary-card-link"
                            >
                                {renderSummaryCard(card)}
                            </Link>
                        ) : (
                            <div key={card.title} className="summary-card">
                                {renderSummaryCard(card)}
                            </div>
                        )
                    ))}
                </div>
            </section>

            <section className="dashboard-section">
                <h2 className="dashboard-section-title">
                    Monthly Overview
                </h2>

                <div className="dashboard-summary dashboard-monthly-summary">
                    {summaryCards.slice(3).map(card => (
                        <div key={card.title} className="summary-card">
                            {renderSummaryCard(card)}
                        </div>
                    ))}
                </div>
            </section>

            <section className="dashboard-chart">
                <div className="chart-header">
                    <div>
                        <h2>Income vs Expenses</h2>
                        <p>Your financial activity over the last 12 months</p>
                    </div>

                    <span className="chart-period">Last 12 months</span>
                </div>

                <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={monthlyData}
                            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                            barGap={5}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="var(--border-color)"
                            />

                            <XAxis
                                dataKey="month"
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: 'var(--text-secondary)',
                                    fontSize: 12
                                }}
                                dy={10}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: 'var(--text-secondary)',
                                    fontSize: 12
                                }}
                                tickFormatter={value =>
                                    `€${Number(value).toLocaleString('it-IT')}`
                                }
                                width={75}
                            />

                            <Tooltip
                                formatter={value => formatCurrency(value)}
                                itemSorter={item =>
                                    item.dataKey === 'income' ? 0 : 1
                                }
                                contentStyle={{
                                    backgroundColor: 'var(--card-background)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '10px',
                                    color: 'var(--text-primary)'
                                }}
                                labelStyle={{
                                    color: 'var(--text-primary)',
                                    fontWeight: 600,
                                    marginBottom: 6
                                }}
                                cursor={{
                                    fill: 'rgba(255, 255, 255, 0.05)'
                                }}
                            />

                            <Legend
                                verticalAlign="top"
                                align="right"
                                iconType="circle"
                                iconSize={8}
                                itemSorter={item =>
                                    item.dataKey === 'income' ? 0 : 1
                                }
                                wrapperStyle={{ paddingBottom: 20 }}
                            />

                            <Bar
                                dataKey="income"
                                name="Income"
                                fill="#2563eb"
                                radius={[5, 5, 0, 0]}
                                maxBarSize={28}
                            />

                            <Bar
                                dataKey="expenses"
                                name="Expenses"
                                fill="#f97316"
                                radius={[5, 5, 0, 0]}
                                maxBarSize={28}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    );
}

export default Dashboard;