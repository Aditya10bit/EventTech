import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import CartContext from '../../context/CartContext';
import { LogOut, User, ShoppingCart } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { getCartCount } = useContext(CartContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="glass-panel" style={{
            position: 'sticky',
            top: 0,
            zIndex: 50,
            padding: '1rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem'
        }}>
            <Link to="/portal" style={{ fontSize: '1.5rem', fontWeight: 'bold' }} className="text-gradient">
                EventTech
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                {user && user.role === 'Admin' && (
                    <Link to="/admin" style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                        Admin Panel
                    </Link>
                )}
                {user && user.role === 'Vendor' && (
                    <Link to="/portal/vendor-dashboard" style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                        Vendor Portal
                    </Link>
                )}
                {user && user.role === 'User' && (
                    <Link to="/portal/guests" style={{ color: 'var(--text-primary)', marginRight: '1rem', fontWeight: '500' }}>
                        Guest List
                    </Link>
                )}
                {user && user.role === 'User' && (
                    <Link to="/portal/orders" style={{ color: 'var(--text-primary)', marginRight: '1rem', fontWeight: '500' }}>
                        My Orders
                    </Link>
                )}
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                        <User size={18} />
                        <span>{user.name}</span>
                    </div>
                )}

                {user && user.role === 'User' && (
                    <Link to="/portal/cart" style={{ position: 'relative', color: 'var(--text-primary)' }}>
                        <ShoppingCart size={24} />
                        {getCartCount() > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                background: 'var(--accent-secondary)',
                                color: 'white',
                                fontSize: '0.7rem',
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold'
                            }}>
                                {getCartCount()}
                            </span>
                        )}
                    </Link>
                )}

                <button
                    onClick={handleLogout}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <LogOut size={20} />
                    {/* <span>Logout</span> */}
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
