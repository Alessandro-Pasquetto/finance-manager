import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
    `€ ${Number(value).toLocaleString('it-IT', {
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
        async function loadDashboard() {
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
            } catch (err) {
                setError('Unable to load dashboard data.');
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const totalAssets = totalBalance + totalInvestmentValue;
    const currentMonthData = monthlyData[monthlyData.length - 1];

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
            </div>

            {error && <p className="dashboard-error">{error}</p>}

            <section className="dashboard-summary">
                <div className="summary-card">
                    <h3>Total Assets</h3>
                    <p>
                        {loading ? 'Loading...' : formatCurrency(totalAssets)}
                    </p>
                </div>

                <Link to="/accounts" className="summary-card summary-card-link">
                    <h3>Total Balance</h3>
                    <p>
                        {loading ? 'Loading...' : formatCurrency(totalBalance)}
                    </p>
                </Link>

                <div className="summary-card">
                    <h3>Investments</h3>
                    <p>
                        {loading
                            ? 'Loading...'
                            : formatCurrency(totalInvestmentValue)}
                    </p>
                </div>

                <div className="summary-card">
                    <h3>Income (This Month)</h3>
                    <p>
                        {loading
                            ? 'Loading...'
                            : formatCurrency(currentMonthData?.income ?? 0)}
                    </p>
                </div>

                <div className="summary-card">
                    <h3>Expenses (This Month)</h3>
                    <p>
                        {loading
                            ? 'Loading...'
                            : formatCurrency(currentMonthData?.expenses ?? 0)}
                    </p>
                </div>
            </section>

            <section className="dashboard-chart">
                <div className="chart-header">
                    <h2>Income vs Expenses</h2>
                    <span>Last 12 months</span>
                </div>

                <div className="chart-container">
                    {loading ? (
                        <p>Loading chart data...</p>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={monthlyData}
                                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={value => `€${value}`}
                                />

                                <Tooltip
                                    formatter={value => formatCurrency(value)}
                                    itemSorter={item => item.dataKey === 'income' ? 0 : 1}
                                />

                                <Legend
                                    itemSorter={item => item.dataKey === 'income' ? 0 : 1}
                                />

                                <Bar
                                    dataKey="income"
                                    name="Income"
                                    fill="#2563eb"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    dataKey="expenses"
                                    name="Expenses"
                                    fill="#f97316"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Dashboard;