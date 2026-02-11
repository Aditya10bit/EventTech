import { useEffect, useState, useContext } from 'react';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';
import AuthContext from '../../context/AuthContext';
import { Check, Clock, X, RefreshCw, Plus, Store, Banknote, ShoppingBag, TrendingUp, Users } from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'vendors', 'maintenance', 'analytics'
    const [newVendor, setNewVendor] = useState({ name: '', category: 'Venue', rating: 5, status: 'Active' });

    // Maintenance State
    const [maintenanceTab, setMaintenanceTab] = useState('memberships'); // 'memberships', 'assign', 'users'
    const [memberships, setMemberships] = useState([]);
    const [newMembership, setNewMembership] = useState({ name: '', price: '', duration_months: 12, description: '', benefits: '' });
    const [vendors, setVendors] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedVendorid, setSelectedVendorId] = useState('');
    const [selectedMembershipId, setSelectedMembershipId] = useState('');

    const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, pendingOrders: 0 });
    const [analytics, setAnalytics] = useState({ topVendors: [], topCategories: [], statusBreakdown: [], paymentBreakdown: [] });

    useEffect(() => {
        if (activeTab === 'orders' || activeTab === 'analytics') fetchOrders();
        if (activeTab === 'maintenance') {
            fetchMemberships();
            fetchVendors();
            fetchUsers();
        }
    }, [activeTab]);

    // Calculate analytics whenever orders change
    useEffect(() => {
        if (orders.length > 0) {
            calculateAnalytics(orders);
        }
    }, [orders]);

    const calculateAnalytics = (ordersData) => {

        // 1. Top Categories by order count
        const catMap = {};
        ordersData.forEach(order => {
            order.items.forEach(item => {
                if (item.category) {
                    catMap[item.category] = (catMap[item.category] || 0) + 1;
                }
            });
        });
        const sortedCats = Object.entries(catMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({ name, count }));

        // 2. Top Vendors by Revenue (using vendor_name from items)
        const vendorRevenue = {};
        ordersData.forEach(order => {
            if (order.status !== 'Cancelled') {
                order.items.forEach(item => {
                    const vendorName = item.vendor_name || 'Unknown Vendor';
                    vendorRevenue[vendorName] = (vendorRevenue[vendorName] || 0) + (item.price * item.quantity);
                });
            }
        });
        const topVendors = Object.entries(vendorRevenue)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, revenue]) => ({ name, revenue }));

        // 3. Order Status Breakdown
        const statusMap = {};
        ordersData.forEach(order => {
            statusMap[order.status] = (statusMap[order.status] || 0) + 1;
        });
        const statusBreakdown = Object.entries(statusMap).map(([status, count]) => ({ status, count }));

        // 4. Payment Method Distribution
        const paymentMap = {};
        ordersData.forEach(order => {
            const method = order.payment_details?.method || 'Unknown';
            paymentMap[method] = (paymentMap[method] || 0) + 1;
        });
        const paymentBreakdown = Object.entries(paymentMap).map(([method, count]) => ({ method, count }));

        setAnalytics({
            topVendors,
            topCategories: sortedCats,
            statusBreakdown,
            paymentBreakdown
        });
    };

    const calculateStats = (data) => {
        const totalRevenue = data.reduce((acc, order) => acc + (order.status !== 'Cancelled' ? order.total_price : 0), 0);
        const totalOrders = data.length;
        const pendingOrders = data.filter(o => o.status === 'Requested' || o.status === 'Confirmed').length;
        setStats({ totalRevenue, totalOrders, pendingOrders });
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            // Ensure we get populated items -> vendor if possible, but standard endpoint might not depth-populate.
            const { data } = await api.get('/orders');
            setOrders(data);
            calculateStats(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMemberships = async () => {
        try {
            const { data } = await api.get('/memberships');
            setMemberships(data);
        } catch (error) {
            console.error("Failed to fetch memberships", error);
        }
    };

    const fetchVendors = async () => {
        try {
            const { data } = await api.get('/vendors');
            setVendors(data);
        } catch (error) {
            console.error("Failed to fetch vendors", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    };

    const handleCreateMembership = async (e) => {
        e.preventDefault();
        try {
            const benefitsArray = newMembership.benefits.split(',').map(b => b.trim());
            const { data } = await api.post('/memberships', { ...newMembership, benefits: benefitsArray });
            setMemberships([...memberships, data]);
            setNewMembership({ name: '', price: '', duration_months: 12, description: '', benefits: '' });
            alert('Membership Type Created!');
        } catch (error) {
            console.error(error);
            alert('Failed to create membership');
        }
    };

    const handleAssignMembership = async () => {
        if (!selectedVendorid || !selectedMembershipId) return alert('Please select vendor and membership');
        try {
            await api.post('/memberships/assign', { vendorId: selectedVendorid, membershipId: selectedMembershipId });
            alert('Membership Assigned!');
            fetchVendors(); // Refresh to show updated status if we were displaying it
        } catch (error) {
            console.error(error);
            alert('Failed to assign membership');
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/users/${id}`);
                setUsers(users.filter(u => u._id !== id));
                alert('User deleted');
            } catch (error) {
                console.error(error);
                alert('Failed to delete user');
            }
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await api.put(`/orders/${id}/status`, { status: newStatus });
            setOrders(orders.map(order =>
                order._id === id ? { ...order, status: newStatus } : order
            ));
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status");
        }
    };

    const handleAddVendor = async (e) => {
        e.preventDefault();
        try {
            await api.post('/vendors', newVendor);
            alert("Vendor added successfully!");
            setNewVendor({ name: '', category: 'Venue', rating: 5, status: 'Active' });
        } catch (error) {
            console.error("Failed to add vendor", error);
            alert("Failed to add vendor");
        }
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

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Admin Dashboard</h1>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(52, 211, 153, 0.2)', color: '#34d399' }}>
                            <Banknote size={24} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Revenue</p>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{stats.totalRevenue.toLocaleString()}</h3>
                        </div>
                    </div>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(96, 165, 250, 0.2)', color: '#60a5fa' }}>
                            <ShoppingBag size={24} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Orders</p>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalOrders}</h3>
                        </div>
                    </div>
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(251, 191, 36, 0.2)', color: '#fbbf24' }}>
                            <Clock size={24} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Pending Orders</p>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.pendingOrders}</h3>
                        </div>
                    </div>

                    {/* Tiny Analytics - Top Categories */}
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', gridColumn: 'span 1' }}>
                        <h4 style={{ fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <TrendingUp size={18} /> Top Categories
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {analytics.topCategories.length > 0 ? analytics.topCategories.map((cat, index) => (
                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span>{cat.name}</span>
                                    <span style={{ fontWeight: 'bold' }}>{cat.count} orders</span>
                                </div>
                            )) : <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No data yet</p>}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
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
                        <Clock size={16} /> Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('vendors')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: activeTab === 'vendors' ? 'var(--accent-primary)' : 'transparent',
                            border: '1px solid var(--accent-primary)',
                            color: activeTab === 'vendors' ? 'white' : 'var(--accent-primary)',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <Store size={16} /> Add Vendor
                    </button>
                    <button
                        onClick={() => setActiveTab('maintenance')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: activeTab === 'maintenance' ? 'var(--accent-primary)' : 'transparent',
                            border: '1px solid var(--accent-primary)',
                            color: activeTab === 'maintenance' ? 'white' : 'var(--accent-primary)',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <TrendingUp size={16} /> Maintenance
                    </button>
                    <button
                        onClick={() => setActiveTab('analytics')}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: activeTab === 'analytics' ? 'var(--accent-primary)' : 'transparent',
                            border: '1px solid var(--accent-primary)',
                            color: activeTab === 'analytics' ? 'white' : 'var(--accent-primary)',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <TrendingUp size={16} /> Analytics
                    </button>
                </div>

                {activeTab === 'orders' && (
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Recent Orders</h2>
                            <button onClick={fetchOrders} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <RefreshCw size={20} />
                            </button>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                    <th style={{ paddingBottom: '1rem' }}>Order ID</th>
                                    <th style={{ paddingBottom: '1rem' }}>User</th>
                                    <th style={{ paddingBottom: '1rem' }}>Items</th>
                                    <th style={{ paddingBottom: '1rem' }}>Total</th>
                                    <th style={{ paddingBottom: '1rem' }}>Payment</th>
                                    <th style={{ paddingBottom: '1rem' }}>Status</th>
                                    <th style={{ paddingBottom: '1rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem 0', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                            {order._id.substring(order._id.length - 6).toUpperCase()}
                                        </td>
                                        <td style={{ padding: '1rem 0' }}>
                                            <div style={{ fontWeight: 'bold' }}>{order.user ? order.user.name : 'Unknown'}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{order.user?.email}</div>
                                        </td>
                                        <td style={{ padding: '1rem 0' }}>
                                            {order.items.length} items
                                        </td>
                                        <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>
                                            ₹{order.total_price.toLocaleString()}
                                        </td>
                                        <td style={{ padding: '1rem 0' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: 'var(--radius-sm)',
                                                background: order.payment_details.method === 'UPI' ? 'rgba(236, 72, 153, 0.2)' : 'rgba(139, 92, 246, 0.2)',
                                                color: order.payment_details.method === 'UPI' ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                                                fontSize: '0.85rem'
                                            }}>
                                                {order.payment_details.method}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 0' }}>
                                            <span style={{ color: getStatusColor(order.status), fontWeight: 'bold' }}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 0' }}>
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                                style={{
                                                    padding: '0.5rem',
                                                    background: 'var(--bg-secondary)',
                                                    border: '1px solid var(--border-color)',
                                                    color: 'var(--text-primary)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    outline: 'none',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <option value="Requested">Requested</option>
                                                <option value="Confirmed">Confirmed</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'vendors' && (
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', maxWidth: '600px', margin: '0 auto' }}>
                        <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Add New Vendor</h2>
                        <form onSubmit={handleAddVendor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Vendor Name</label>
                                <input
                                    type="text"
                                    value={newVendor.name}
                                    onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
                                    required
                                    style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Category</label>
                                <select
                                    value={newVendor.category}
                                    onChange={(e) => setNewVendor({ ...newVendor, category: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white' }}
                                >
                                    <option value="Venue">Venue</option>
                                    <option value="Catering">Catering</option>
                                    <option value="Photography">Photography</option>
                                    <option value="Decoration">Decoration</option>
                                    <option value="Music/DJ">Music/DJ</option>
                                    <option value="Florist">Florist</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Rating</label>
                                <input
                                    type="number"
                                    min="1" max="5" step="0.1"
                                    value={newVendor.rating}
                                    onChange={(e) => setNewVendor({ ...newVendor, rating: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'white' }}
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <Plus size={18} /> Add Vendor
                            </button>
                        </form>
                    </div>
                )}

                {activeTab === 'maintenance' && (
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)' }}>
                            <button
                                onClick={() => setMaintenanceTab('memberships')}
                                style={{
                                    padding: '1rem 0',
                                    background: 'transparent',
                                    border: 'none',
                                    color: maintenanceTab === 'memberships' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                    fontWeight: 'bold',
                                    borderBottom: maintenanceTab === 'memberships' ? '2px solid var(--accent-primary)' : 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                Memberships Types
                            </button>
                            <button
                                onClick={() => setMaintenanceTab('assign')}
                                style={{
                                    padding: '1rem 0',
                                    background: 'transparent',
                                    border: 'none',
                                    color: maintenanceTab === 'assign' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                    fontWeight: 'bold',
                                    borderBottom: maintenanceTab === 'assign' ? '2px solid var(--accent-primary)' : 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                Assign Membership
                            </button>
                            <button
                                onClick={() => setMaintenanceTab('users')}
                                style={{
                                    padding: '1rem 0',
                                    background: 'transparent',
                                    border: 'none',
                                    color: maintenanceTab === 'users' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                    fontWeight: 'bold',
                                    borderBottom: maintenanceTab === 'users' ? '2px solid var(--accent-primary)' : 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                User Management
                            </button>
                        </div>

                        {maintenanceTab === 'memberships' ? (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                <div>
                                    <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Create Membership Type</h3>
                                    <form onSubmit={handleCreateMembership} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <input type="text" placeholder="Name (e.g. Gold)" value={newMembership.name} onChange={e => setNewMembership({ ...newMembership, name: e.target.value })} required style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                                        <input type="number" placeholder="Price (₹)" value={newMembership.price} onChange={e => setNewMembership({ ...newMembership, price: e.target.value })} required style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                                        <input type="number" placeholder="Duration (Months)" value={newMembership.duration_months} onChange={e => setNewMembership({ ...newMembership, duration_months: e.target.value })} required style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                                        <input type="text" placeholder="Description" value={newMembership.description} onChange={e => setNewMembership({ ...newMembership, description: e.target.value })} style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                                        <input type="text" placeholder="Benefits (comma separated)" value={newMembership.benefits} onChange={e => setNewMembership({ ...newMembership, benefits: e.target.value })} style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                                        <button type="submit" className="btn-primary">Create Membership</button>
                                    </form>
                                </div>
                                <div>
                                    <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Existing Memberships</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {memberships.map(m => (
                                            <div key={m._id} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                                <div style={{ display: 'flex', justifySelf: 'space-between', alignItems: 'center' }}>
                                                    <h4 style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{m.name}</h4>
                                                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{m.price}</span>
                                                </div>
                                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{m.duration_months} Months</p>
                                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{m.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : maintenanceTab === 'assign' ? (
                            <div>
                                <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Assign Membership to Vendor</h3>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', maxWidth: '600px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Select Vendor</label>
                                        <select
                                            value={selectedVendorid}
                                            onChange={e => setSelectedVendorId(e.target.value)}
                                            style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }}
                                        >
                                            <option value="">-- Select Vendor --</option>
                                            {vendors.map(v => (
                                                <option key={v._id} value={v._id}>{v.name} ({v.category})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Select Membership</label>
                                        <select
                                            value={selectedMembershipId}
                                            onChange={e => setSelectedMembershipId(e.target.value)}
                                            style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }}
                                        >
                                            <option value="">-- Select Membership --</option>
                                            {memberships.map(m => (
                                                <option key={m._id} value={m._id}>{m.name} - ₹{m.price}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button onClick={handleAssignMembership} className="btn-primary" style={{ height: '42px', display: 'flex', alignItems: 'center' }}>
                                        Assign
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="glass-panel" style={{ padding: '0', borderRadius: 'var(--radius-md)', overflowX: 'auto', background: 'transparent' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                            <th style={{ padding: '1rem', paddingBottom: '1rem' }}>Name</th>
                                            <th style={{ padding: '1rem', paddingBottom: '1rem' }}>Email</th>
                                            <th style={{ padding: '1rem', paddingBottom: '1rem' }}>Role</th>
                                            <th style={{ padding: '1rem', paddingBottom: '1rem' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '1rem' }}>{u.name}</td>
                                                <td style={{ padding: '1rem' }}>{u.email}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        padding: '0.25rem 0.5rem',
                                                        borderRadius: '999px',
                                                        background: u.role === 'Admin' ? 'rgba(239, 68, 68, 0.2)' : u.role === 'Vendor' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                                        color: u.role === 'Admin' ? '#fca5a5' : u.role === 'Vendor' ? '#fcd34d' : '#6ee7b7',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <button
                                                        onClick={() => handleDeleteUser(u._id)}
                                                        style={{
                                                            padding: '0.5rem',
                                                            background: 'rgba(239, 68, 68, 0.2)',
                                                            border: 'none',
                                                            color: '#fca5a5',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            display: 'flex', alignItems: 'center', gap: '0.25rem'
                                                        }}
                                                    >
                                                        <X size={14} /> Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'analytics' && (
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>Analytics & Insights</h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                            {/* Top Categories */}
                            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <TrendingUp size={20} /> Top Categories
                                </h3>
                                {analytics.topCategories.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {analytics.topCategories.map((cat, index) => {
                                            const maxCount = analytics.topCategories[0].count;
                                            const percentage = (cat.count / maxCount) * 100;
                                            return (
                                                <div key={index}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                        <span style={{ fontWeight: '500' }}>{cat.name}</span>
                                                        <span style={{ color: 'var(--text-secondary)' }}>{cat.count} orders</span>
                                                    </div>
                                                    <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${percentage}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', transition: 'width 0.3s ease' }} />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>No order data available yet</p>
                                )}
                            </div>

                            {/* Top Vendors by Revenue */}
                            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Store size={20} /> Top Vendors by Revenue
                                </h3>
                                {analytics.topVendors.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {analytics.topVendors.map((vendor, index) => {
                                            const maxRevenue = analytics.topVendors[0].revenue;
                                            const percentage = (vendor.revenue / maxRevenue) * 100;
                                            return (
                                                <div key={index}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                        <span style={{ fontWeight: '500' }}>{vendor.name}</span>
                                                        <span style={{ color: '#34d399', fontWeight: 'bold' }}>₹{vendor.revenue.toLocaleString()}</span>
                                                    </div>
                                                    <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${percentage}%`, height: '100%', background: 'linear-gradient(90deg, #34d399, #10b981)', transition: 'width 0.3s ease' }} />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>No vendor revenue data available yet</p>
                                )}
                            </div>

                            {/* Order Status Breakdown */}
                            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ShoppingBag size={20} /> Order Status Breakdown
                                </h3>
                                {analytics.statusBreakdown.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {analytics.statusBreakdown.map((item, index) => {
                                            const totalOrders = analytics.statusBreakdown.reduce((sum, s) => sum + s.count, 0);
                                            const percentage = ((item.count / totalOrders) * 100).toFixed(1);
                                            const statusColors = {
                                                'Requested': '#facc15',
                                                'Confirmed': '#60a5fa',
                                                'In Progress': '#a78bfa',
                                                'Completed': '#4ade80',
                                                'Cancelled': '#f87171'
                                            };
                                            return (
                                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: statusColors[item.status] || '#94a3b8' }} />
                                                        <span style={{ fontWeight: '500' }}>{item.status}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{percentage}%</span>
                                                        <span style={{ fontWeight: 'bold' }}>{item.count}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>No status data available yet</p>
                                )}
                            </div>

                            {/* Payment Method Distribution */}
                            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Banknote size={20} /> Payment Methods
                                </h3>
                                {analytics.paymentBreakdown.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {analytics.paymentBreakdown.map((item, index) => {
                                            const totalPayments = analytics.paymentBreakdown.reduce((sum, p) => sum + p.count, 0);
                                            const percentage = ((item.count / totalPayments) * 100).toFixed(1);
                                            const paymentColors = {
                                                'UPI': '#ec4899',
                                                'Card': '#8b5cf6',
                                                'Cash': '#34d399'
                                            };
                                            return (
                                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: paymentColors[item.method] || '#94a3b8' }} />
                                                        <span style={{ fontWeight: '500' }}>{item.method}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{percentage}%</span>
                                                        <span style={{ fontWeight: 'bold' }}>{item.count}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)' }}>No payment data available yet</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
