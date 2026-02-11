import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import CartContext from '../../context/CartContext';
import { ArrowLeft, Trash2 } from 'lucide-react';

const CartPage = () => {
    const { cartItems, removeFromCart, getCartTotal } = useContext(CartContext);
    const navigate = useNavigate();

    if (cartItems.length === 0) {
        return (
            <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
                <Navbar />
                <main style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Your Cart is Empty</h1>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Looks like you haven't added any items yet.</p>
                    <button
                        onClick={() => navigate('/portal')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'var(--accent-primary)',
                            border: 'none',
                            borderRadius: 'var(--radius-md)',
                            color: 'white',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        Start Planning
                    </button>
                </main>
            </div>
        )
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />

            <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 2rem' }}>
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
                    <ArrowLeft size={20} /> Continue Shopping
                </button>

                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Your Event Cart</h1>

                <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                <th style={{ paddingBottom: '1rem' }}>Item</th>
                                <th style={{ paddingBottom: '1rem' }}>Vendor</th>
                                <th style={{ paddingBottom: '1rem' }}>Price</th>
                                <th style={{ paddingBottom: '1rem' }}>Qty</th>
                                <th style={{ paddingBottom: '1rem' }}>Total</th>
                                <th style={{ paddingBottom: '1rem' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {cartItems.map((item) => (
                                <tr key={item._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem 0' }}>
                                        <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                                    </td>
                                    <td style={{ padding: '1rem 0', color: 'var(--text-secondary)' }}>
                                        {item.vendor && item.vendor.name ? item.vendor.name : 'Unknown Vendor'}
                                    </td>
                                    <td style={{ padding: '1rem 0' }}>₹{item.base_price.toLocaleString()}</td>
                                    <td style={{ padding: '1rem 0' }}>{item.qty}</td>
                                    <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>₹{(item.base_price * item.qty).toLocaleString()}</td>
                                    <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                        <button
                                            onClick={() => removeFromCart(item._id)}
                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <div style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                            Total: <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--accent-primary)' }}>₹{getCartTotal().toLocaleString()}</span>
                        </div>
                        <button
                            onClick={() => navigate('/portal/checkout')}
                            style={{
                                padding: '0.75rem 2rem',
                                background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))',
                                border: 'none',
                                borderRadius: 'var(--radius-md)',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '1.1rem',
                                cursor: 'pointer'
                            }}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CartPage;
