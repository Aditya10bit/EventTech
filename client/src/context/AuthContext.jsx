import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in (token exists)
        const token = localStorage.getItem('token');
        if (token) {
            // In a real app, you'd validate the token with an API call here.
            // For now, we'll decode it or just assume it's valid if we want to be quick, 
            // but better to fetch user profile.
            // Let's mimic a "fetch me" 
            // For Phase 2, we will just set a simple state or decode if needed.
            // To keep it robust, let's assume valid for now or clear if 401.
            setUser({ token }); // Ideally fetch user details
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', data.token);
            setUser(data);
            return { success: true, data };
        } catch (error) {
            console.error("Login failed", error);
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
