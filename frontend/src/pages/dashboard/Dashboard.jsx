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

import './Dashboard.css';

const monthlyData = [
    { month: 'Jul', income: 2100, expenses: 1400 },
    { month: 'Aug', income: 2400, expenses: 1600 },
    { month: 'Sep', income: 2200, expenses: 1300 },
    { month: 'Oct', income: 2600, expenses: 1500 },
    { month: 'Nov', income: 2300, expenses: 1700 },
    { month: 'Dec', income: 2500, expenses: 1200 },
];

function Dashboard() {
    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
            </div>

            <section className="dashboard-summary">
                <div className="summary-card">
                    <h3>Total Assets</h3>
                    <p>€ 24,850.00</p>
                </div>

                <div className="summary-card">
                    <h3>Cash Balance</h3>
                    <p>€ 8,350.00</p>
                </div>

                <div className="summary-card">
                    <h3>Investments</h3>
                    <p>€ 16,500.00</p>
                </div>

                <div className="summary-card">
                    <h3>Income</h3>
                    <p>€ 2,500.00</p>
                </div>

                <div className="summary-card">
                    <h3>Expenses</h3>
                    <p>€ 1,200.00</p>
                </div>
            </section>

            <section className="dashboard-chart">
                <div className="chart-header">
                    <h2>Income vs Expenses</h2>
                    <span>Last 6 months</span>
                </div>

                <div className="chart-container">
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
                                tickFormatter={(value) => `€${value}`}
                            />

                            <Tooltip
                                formatter={(value) =>
                                    `€ ${value.toLocaleString('it-IT')}`
                                }
                            />

                            <Legend />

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
                </div>
            </section>

            <section className="dashboard-transactions">
                <h2>Recent Transactions</h2>
            </section>
        </div>
    );
}

export default Dashboard;