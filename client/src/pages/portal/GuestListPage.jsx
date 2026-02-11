import { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';
import { Users, Plus, Trash2, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const GuestListPage = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newGuest, setNewGuest] = useState({ name: '', email: '' });

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        try {
            const { data } = await api.get('/guests');
            setGuests(data);
        } catch (error) {
            console.error("Failed to fetch guests", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddGuest = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/guests', newGuest);
            setGuests([...guests, data]);
            setNewGuest({ name: '', email: '' });
        } catch (error) {
            console.error("Failed to add guest", error);
            alert("Failed to add guest");
        }
    };

    const handleDeleteGuest = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/guests/${id}`);
            setGuests(guests.filter(g => g._id !== id));
        } catch (error) {
            console.error("Failed to delete guest", error);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Navbar />
            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Guest List</h1>
                    <div style={{ background: 'var(--card-bg)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                        <Users size={20} style={{ marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle' }} />
                        <span style={{ fontWeight: 'bold' }}>{guests.length} Guests</span>
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', borderRadius: 'var(--radius-md)' }}>
                    <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Add New Guest</h3>
                    <form onSubmit={handleAddGuest} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="Guest Name"
                            value={newGuest.name}
                            onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                            required
                            style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'white' }}
                        />
                        <input
                            type="email"
                            placeholder="Guest Email"
                            value={newGuest.email}
                            onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
                            required
                            style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'white' }}
                        />
                        <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Plus size={18} /> Add
                        </button>
                    </form>
                </div>

                {loading ? <p>Loading guests...</p> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {guests.map((guest, index) => (
                            <motion.div
                                key={guest._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-panel"
                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderRadius: 'var(--radius-sm)' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                                        {guest.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 'bold' }}>{guest.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Mail size={12} /> {guest.email}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem', borderRadius: '999px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                        {guest.status}
                                    </span>
                                    <button onClick={() => handleDeleteGuest(guest._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default GuestListPage;
