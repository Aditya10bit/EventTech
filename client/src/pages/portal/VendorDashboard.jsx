import { useEffect, useState, useContext } from 'react';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';
import AuthContext from '../../context/AuthContext';
import { Package, ShoppingBag, Plus, Edit, Trash2 } from 'lucide-react';

const VendorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('items'); // 'items' or 'orders'
    const [items, setItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (activeTab === 'items') fetchItems();
        else fetchOrders();
    }, [activeTab]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/vendors/me/items');
            setItems(data);
        } catch (error) {
            console.error("Failed to fetch items", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/vendors/me/orders');
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    const calculateEarnings = () => {
        // Simple approximation: Revenue from orders that are not cancelled
        // Ideally we filter by items belonging to this vendor
        if (!items.length || !orders.length) return 0;

        const myItemIds = new Set(items.map(i => i._id));

        return orders.reduce((total, order) => {
            if (order.status === 'Cancelled') return total;

            const orderEarnings = order.items.reduce((sum, orderItem) => {
                // Check if this item belongs to the vendor
                if (orderItem.item && myItemIds.has(orderItem.item._id)) {
                    return sum + (orderItem.item.base_price * orderItem.quantity);
                }
                return sum;
            }, 0);

            return total + orderEarnings;
        }, 0);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Requested': return '#facc15';
            case 'Confirmed': return '#60a5fa';
            case 'In Progress': return '#a78bfa';
            case 'Completed': return '#4ade80';
            case 'Cancelled': return '#f87171';
            default: return '#94a3b8';
        }
    };

    const [showAddModal, setShowAddModal] = useState(false);
    const [newItem, setNewItem] = useState({ name: '', description: '', base_price: '' });

    const handleAddItem = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/items', newItem);
            setItems([...items, data]);
            setShowAddModal(false);
            setNewItem({ name: '', description: '', base_price: '' });
            alert('Item added successfully!');
        } catch (error) {
            console.error("Failed to add item", error);
            alert('Failed to add item');
        }
    };

    const handleDeleteItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/items/${id}`);
            setItems(items.filter(i => i._id !== id));
        } catch (error) {
            console.error("Failed to delete item", error);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Vendor Dashboard</h1>
                    <div style={{ background: 'var(--card-bg)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                        <span style={{ color: 'var(--text-secondary)', marginRight: '0.5rem' }}>Total Earnings:</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>₹{calculateEarnings().toLocaleString()}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        onClick={() => setActiveTab('items')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: activeTab === 'items' ? 'var(--accent-primary)' : 'transparent',
                            border: '1px solid var(--accent-primary)',
                            color: activeTab === 'items' ? 'white' : 'var(--accent-primary)',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <Package size={16} /> My Items
                    </button>
                    <button
                        onClick={() => setActiveTab('orders')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: activeTab === 'orders' ? 'var(--accent-primary)' : 'transparent',
                            border: '1px solid var(--accent-primary)',
                            color: activeTab === 'orders' ? 'white' : 'var(--accent-primary)',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <ShoppingBag size={16} /> My Orders
                    </button>
                </div>

                {activeTab === 'items' ? (
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Products</h2>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <Plus size={18} /> Add Item
                            </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            {items.map(item => (
                                <div key={item._id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                                    <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{item.name}</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{item.description}</p>
                                    <p style={{ color: 'var(--accent-primary)', fontWeight: 'bold', marginBottom: '1rem' }}>₹{item.base_price.toLocaleString()}</p>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button style={{ flex: 1, padding: '0.5rem', background: 'var(--bg-secondary)', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                                            <Edit size={14} /> Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteItem(item._id)}
                                            style={{ flex: 1, padding: '0.5rem', background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: '#fca5a5', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '0.25rem' }}
                                        >
                                            <Trash2 size={14} /> Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {items.length === 0 && !loading && <p>No items found.</p>}
                    </div>
                ) : (
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Orders</h2>
                        {orders.length === 0 && !loading && <p>No orders yet.</p>}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {orders.map(order => (
                                <div key={order._id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 'bold' }}>Order #{order._id.substring(order._id.length - 6).toUpperCase()}</span>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '999px',
                                            background: `${getStatusColor(order.status)}20`,
                                            color: getStatusColor(order.status),
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold'
                                        }}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        User: {order.user ? order.user.name : 'Unknown'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Add Item Modal */}
                {showAddModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000
                    }}>
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', width: '100%', maxWidth: '500px' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Add New Item</h2>
                            <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Item Name</label>
                                    <input
                                        type="text"
                                        value={newItem.name}
                                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Description</label>
                                    <textarea
                                        value={newItem.description}
                                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white', minHeight: '100px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Base Price (₹)</label>
                                    <input
                                        type="number"
                                        value={newItem.base_price}
                                        onChange={(e) => setNewItem({ ...newItem, base_price: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Add Item</button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorDashboard;
