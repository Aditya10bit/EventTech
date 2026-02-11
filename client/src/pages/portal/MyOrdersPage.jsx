import { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';
import { Clock, CheckCircle, XCircle, Package } from 'lucide-react';
import { motion } from 'framer-motion';

const MyOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const { data } = await api.get('/orders/myorders');
                setOrders(data);
            } catch (error) {
                console.error("Failed to fetch orders", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Requested': return '#facc15'; // Yellow
            case 'Confirmed': return '#60a5fa'; // Blue
            case 'In Progress': return '#a78bfa'; // Purple
            case 'Completed': return '#4ade80'; // Green
            case 'Cancelled': return '#f87171'; // Red
            default: return '#94a3b8';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Completed': return <CheckCircle size={18} />;
            case 'Cancelled': return <XCircle size={18} />;
            default: return <Clock size={18} />;
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />
            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>My Orders</h1>

                {loading && <p>Loading your orders...</p>}

                {!loading && orders.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                        <Package size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>You haven't placed any orders yet.</p>
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {orders.map((order, index) => (
                        <motion.div
                            key={order._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="glass-panel"
                            style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <div style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        Order #{order._id.substring(order._id.length - 6).toUpperCase()}
                                    </div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '9999px',
                                    background: `${getStatusColor(order.status)}20`,
                                    color: getStatusColor(order.status),
                                    fontWeight: 'bold',
                                    fontSize: '0.9rem'
                                }}>
                                    {getStatusIcon(order.status)}
                                    {order.status}
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '1rem 0', marginBottom: '1rem' }}>
                                {order.items.map((itemObj, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span>
                                            <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{itemObj.quantity}x</span> {itemObj.item ? itemObj.item.name : 'Unknown Item'}
                                        </span>
                                        <span>₹{itemObj.price_at_booking.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    Payment: <span style={{ color: 'var(--text-primary)' }}>{order.payment_details.method}</span>
                                </div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                                    Total: <span style={{ color: 'var(--accent-primary)' }}>₹{order.total_price.toLocaleString()}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default MyOrdersPage;
