import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import { motion } from 'framer-motion';
import { Utensils, Music, MapPin, Camera, Flower, Flower2 } from 'lucide-react';

const categories = [
    { id: 'Catering', name: 'Catering Services', icon: Utensils, color: 'from-orange-400 to-red-500' },
    { id: 'Music/DJ', name: 'Music & DJ', icon: Music, color: 'from-blue-400 to-indigo-500' },
    { id: 'Venue', name: 'Venue Selection', icon: MapPin, color: 'from-green-400 to-emerald-500' },
    { id: 'Photography', name: 'Photography', icon: Camera, color: 'from-purple-400 to-pink-500' },
    { id: 'Decoration', name: 'Decoration', icon: Flower, color: 'from-pink-400 to-rose-500' },
    { id: 'Florist', name: 'Florist', icon: Flower2, color: 'from-yellow-400 to-orange-500' },
];

const CategoryCard = ({ category, onClick }) => {
    const Icon = category.icon;
    return (
        <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onClick(category.id)}
            className="glass-panel"
            style={{
                padding: '2rem',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem',
                textAlign: 'center',
                minHeight: '200px',
                justifyContent: 'center'
            }}
        >
            <div style={{
                padding: '1rem',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                color: 'var(--accent-primary)'
            }}>
                <Icon size={48} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{category.name}</h3>
        </motion.div>
    );
};

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                        Plan Your Event
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1.1rem' }}>
                        Select a category to browse approved vendors and items.
                    </p>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '2rem'
                    }}>
                        {categories.map((category) => (
                            <CategoryCard
                                key={category.id}
                                category={category}
                                onClick={(id) => navigate(`/portal/category/${encodeURIComponent(id)}`)}
                            />
                        ))}
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

export default Dashboard;
