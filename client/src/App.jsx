import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Login from './pages/Login';
import Dashboard from './pages/portal/Dashboard';
import CategoryPage from './pages/portal/CategoryPage';
import VendorItemsPage from './pages/portal/VendorItemsPage';
import CartPage from './pages/checkout/CartPage';
import CheckoutPage from './pages/checkout/CheckoutPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import MyOrdersPage from './pages/portal/MyOrdersPage';
import GuestListPage from './pages/portal/GuestListPage';
import VendorDashboard from './pages/portal/VendorDashboard';

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/portal" element={<Dashboard />} />
                        <Route path="/portal/category/:type" element={<CategoryPage />} />
                        <Route path="/portal/vendor/:id" element={<VendorItemsPage />} />
                        <Route path="/portal/cart" element={<CartPage />} />
                        <Route path="/portal/checkout" element={<CheckoutPage />} />
                        <Route path="/portal/orders" element={<MyOrdersPage />} />
                        <Route path="/portal/guests" element={<GuestListPage />} />
                        <Route path="/portal/vendor-dashboard" element={<VendorDashboard />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/" element={<Navigate to="/login" replace />} />
                    </Routes>
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
