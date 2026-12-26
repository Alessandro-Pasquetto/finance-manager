import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import './App.css'

import { AuthProvider } from "./context/AuthContext.jsx";
import GuestRoute from './routes/GuestRoute';
import ProtectedRoute from './routes/ProtectedRoute';
import NotFound from './pages/not-found/NotFound';
import Login from './pages/login/Login';
import Register from './pages/register/Register';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import Accounts from './pages/accounts/Accounts';
import AccountDetails from './pages/account-details/AccountDetails';
import Transactions from './pages/transactions/Transactions';
import ScheduledTransactions from './pages/scheduled-transactions/ScheduledTransactions';
import Investments from './pages/investments/Investments';
import InvestmentCatalog from './pages/investment-catalog/InvestmentCatalog';
import Trades from './pages/trades/Trades';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    <Route element={<GuestRoute />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route element={<MainLayout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/accounts" element={<Accounts />} />
                            <Route path="/accounts/:id" element={<AccountDetails />} />
                            <Route path="/transactions" element={<Transactions />} />
                            <Route path="/scheduled-transactions" element={<ScheduledTransactions />} />
                            <Route path="/investments" element={<Investments />} />
                            <Route path="/investments/catalog" element={<InvestmentCatalog />} />
                            <Route path="/trades" element={<Trades />} />
                            <Route path="*" element={<NotFound />} />
                        </Route>
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;