import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api'; // Ensure axios is imported (default export as api)
import { motion } from 'framer-motion';
import { ArrowLeft, Star } from 'lucide-react';

const CategoryPage = () => {
    const { type } = useParams(); // 'Catering', 'Audio/Visual', 'Venue'
    const navigate = useNavigate();
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchVendors = async () => {
            try {
                const { data } = await api.get(`/vendors?category=${encodeURIComponent(type)}`);
                setVendors(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load vendors');
            } finally {
                setLoading(false);
            }
        };
        fetchVendors();
    }, [type]);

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
                    <ArrowLeft size={20} /> Back to Dashboard
                </button>

                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
                    {decodeURIComponent(type)} Vendors
                </h1>

                {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>{error}</p>}

                {!loading && vendors.length === 0 && (
                    <p style={{ color: 'var(--text-secondary)' }}>No vendors found in this category.</p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {vendors.map((vendor) => (
                        <motion.div
                            key={vendor._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-panel"
                            style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{vendor.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fbbf24', marginTop: '0.25rem' }}>
                                        <Star size={16} fill="#fbbf24" />
                                        <span style={{ color: 'var(--text-secondary)' }}>{vendor.rating}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate(`/portal/vendor/${vendor._id}`)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border-color)',
                                        color: 'white',
                                        borderRadius: 'var(--radius-sm)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    View Items
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default CategoryPage;
