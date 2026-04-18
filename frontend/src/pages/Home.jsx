import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TreePine, Leaf, Globe } from 'lucide-react';

const Home = () => {
    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                style={{ marginBottom: '40px' }}
            >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                    <div style={{ padding: '20px', borderRadius: '50%', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                        <TreePine size={64} className="text-light-green" style={{ color: 'var(--accent-green)' }} />
                    </div>
                </div>
                <h1 style={{ fontSize: '3.5rem', marginBottom: '10px' }}>Kayon</h1>
                <p style={{ color: 'var(--light-green)', fontSize: '1.2rem', fontWeight: '500' }}>Eco-Habit Tracker</p>
            </motion.div>

            <motion.div 
                className="glass-card" 
                style={{ padding: '40px', marginBottom: '40px' }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
            >
                <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', lineHeight: '1.4' }}>
                    “Perubahan besar dimulai dari kebiasaan kecil. Hari ini aku sudah berkontribusi untuk bumi 🌍 Kamu kapan?”
                </h2>
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '30px' }}>
                    <Link to="/register" className="btn-primary" style={{ textDecoration: 'none', minWidth: '140px' }}>
                        Join Now
                    </Link>
                    <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none', minWidth: '140px' }}>
                        Login
                    </Link>
                </div>
            </motion.div>

            <motion.div 
                style={{ display: 'flex', gap: '20px', justifyContent: 'center', color: 'var(--light-green)', opacity: 0.8 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ delay: 1, duration: 1 }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Leaf size={18} /> <span>Small Acts</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Globe size={18} /> <span>Big Impact</span>
                </div>
            </motion.div>
        </div>
    );
};

export default Home;
