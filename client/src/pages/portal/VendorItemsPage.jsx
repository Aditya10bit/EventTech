import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';
import CartContext from '../../context/CartContext';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, ShoppingCart } from 'lucide-react';

const VendorItemsPage = () => {
    const { id } = useParams(); // Vendor ID
    const navigate = useNavigate();
    const { addToCart } = useContext(CartContext);
    const [items, setItems] = useState([]);
    const [vendorName, setVendorName] = useState('Vendor');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const { data } = await api.get(`/items?vendor=${id}`);
                setItems(data);
                if (data.length > 0 && data[0].vendor) {
                    setVendorName(data[0].vendor.name);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchItems();
    }, [id]);

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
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
                    <ArrowLeft size={20} /> Back to Vendors
                </button>

                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {vendorName} items
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Select items to add to your event package.
                </p>

                {loading && <p>Loading items...</p>}

                {!loading && items.length === 0 && (
                    <p style={{ color: 'var(--text-secondary)' }}>No items found for this vendor.</p>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {items.map((item) => (
                        <motion.div
                            key={item._id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-panel"
                            style={{
                                padding: '1.5rem',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                height: '100%'
                            }}
                        >
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{item.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                    {item.description}
                                </p>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                    ₹{item.base_price.toLocaleString()}
                                </span>

                                <button
                                    onClick={() => addToCart(item)}
                                    style={{
                                        padding: '0.5rem 0.75rem',
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border-color)',
                                        color: 'white',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = 'var(--accent-primary)'}
                                    onMouseOut={(e) => e.target.style.background = 'var(--bg-secondary)'}
                                >
                                    <Plus size={16} /> Add
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default VendorItemsPage;
