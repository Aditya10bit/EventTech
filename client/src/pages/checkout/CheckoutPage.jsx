import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import CartContext from '../../context/CartContext';
import api from '../../services/api';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const CheckoutPage = () => {
    const { cartItems, getCartTotal, clearCart } = useContext(CartContext);
    const navigate = useNavigate();
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [orderId, setOrderId] = useState(null);

    const handlePlaceOrder = async () => {
        setLoading(true);
        try {
            const orderData = {
                items: cartItems,
                total_price: getCartTotal(),
                payment_method: paymentMethod,
                payment_status: paymentMethod === 'UPI' ? 'Paid' : 'Pending', // Simple logic for demo
                transaction_id: paymentMethod === 'UPI' ? `TXN_${Date.now()}` : null
            };

            const { data } = await api.post('/orders', orderData);
            setOrderId(data._id);
            setSuccess(true);
            clearCart();
        } catch (error) {
            console.error("Order failed", error);
            alert("Failed to place order. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass-panel"
                    style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', maxWidth: '500px' }}
                >
                    <CheckCircle size={64} color="#10b981" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>Order Placed!</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        Your Event items have been requested successfully.<br />
                        Order ID: <span style={{ fontFamily: 'monospace', color: 'var(--text-primary)' }}>{orderId}</span>
                    </p>
                    <button
                        onClick={() => navigate('/portal')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            color: 'white',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer'
                        }}
                    >
                        Return to Dashboard
                    </button>
                </motion.div>
            </div>
        )
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />

            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    <ArrowLeft size={20} /> Back to Cart
                </button>

                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Checkout & Payment</h1>

                <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Order Summary</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Total Items</span>
                        <span>{cartItems.length}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.25rem', fontWeight: 'bold' }}>
                        <span>Total Amount</span>
                        <span style={{ color: 'var(--accent-primary)' }}>₹{getCartTotal().toLocaleString()}</span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Payment Method</h3>

                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                        <label style={{
                            flex: 1,
                            padding: '1rem',
                            border: `1px solid ${paymentMethod === 'Cash' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                            borderRadius: 'var(--radius-md)',
                            background: paymentMethod === 'Cash' ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                            cursor: 'pointer',
                            textAlign: 'center'
                        }}>
                            <input
                                type="radio"
                                name="payment"
                                value="Cash"
                                checked={paymentMethod === 'Cash'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                style={{ display: 'none' }}
                            />
                            <div style={{ fontWeight: 'bold' }}>Cash</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pay at Venue</div>
                        </label>

                        <label style={{
                            flex: 1,
                            padding: '1rem',
                            border: `1px solid ${paymentMethod === 'UPI' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                            borderRadius: 'var(--radius-md)',
                            background: paymentMethod === 'UPI' ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                            cursor: 'pointer',
                            textAlign: 'center'
                        }}>
                            <input
                                type="radio"
                                name="payment"
                                value="UPI"
                                checked={paymentMethod === 'UPI'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                style={{ display: 'none' }}
                            />
                            <div style={{ fontWeight: 'bold' }}>UPI / Online</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Instant Transfer</div>
                        </label>
                    </div>

                    <button
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            background: 'var(--accent-primary)',
                            border: 'none',
                            borderRadius: 'var(--radius-md)',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Processing...' : 'Place Order'}
                    </button>
                </div>
            </main>
        </div>
    );
};

export default CheckoutPage;
