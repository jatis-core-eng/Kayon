import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, ChevronRight, LogOut, Award } from 'lucide-react';

const Dashboard = () => {
    const { user, logout, token } = useAuth();
    const [habits, setHabits] = useState([]);
    const [impact, setImpact] = useState({ totalCo2: 0, habitsCount: 0, badge: '🌱 Eco Beginner' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [habitsRes, impactRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/habits'),
                    axios.get('http://localhost:5000/api/habits/impact', {
                        headers: { 'x-auth-token': token }
                    })
                ]);
                setHabits(habitsRes.data);
                setImpact(impactRes.data);
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            }
        };
        fetchData();
    }, [token]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="container" style={{ padding: '20px 20px 100px 20px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem' }}>Halo, {user?.fullName || 'Eco Hero'}</h2>
                    <p style={{ color: 'var(--light-green)' }}>Semangat untuk hari ini! 🌍</p>
                </div>
                <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: 'var(--light-green)', cursor: 'pointer' }}>
                    <LogOut size={24} />
                </button>
            </div>

            {/* Impact Summary Card */}
            <motion.div 
                className="glass-card" 
                style={{ padding: '25px', marginBottom: '30px', background: 'linear-gradient(135deg, rgba(82, 183, 136, 0.2), rgba(27, 67, 50, 0.4))' }}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '2.5rem' }}>{impact.badge.split(' ')[0]}</div>
                    <div>
                        <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>Badge Kamu</p>
                        <h3 style={{ color: 'var(--accent-green)' }}>{impact.badge.split(' ').slice(1).join(' ')}</h3>
                    </div>
                    <Link to="/leaderboard" style={{ marginLeft: 'auto', background: 'var(--glass-bg)', padding: '8px', borderRadius: '10px', color: 'white' }}>
                        <Trophy size={20} />
                    </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '15px' }}>
                        <p style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '5px' }}>Total Reduksi CO₂</p>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{impact.totalCo2}</span>
                            <span style={{ fontSize: '0.8rem' }}>kg</span>
                        </div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '15px' }}>
                        <p style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '5px' }}>Eco Habits</p>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{impact.habitsCount}</span>
                            <span style={{ fontSize: '0.8rem' }}>Selesai</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Habits Checklist */}
            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Pilih Kegiatan Ramah Lingkungan</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {habits.map((habit, index) => (
                    <motion.div 
                        key={habit.id}
                        className="glass-card"
                        style={{ padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', transition: 'all 0.2s' }}
                        whileHover={{ x: 5, background: 'rgba(255,255,255,0.1)' }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => navigate(`/habit/${habit.id}`)}
                    >
                        <div style={{ fontSize: '1.8rem', background: 'rgba(255,255,255,0.05)', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px' }}>
                            {habit.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>{habit.name}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--light-green)' }}>Reduksi: {habit.co2} kg CO2</p>
                        </div>
                        <ChevronRight size={20} opacity={0.5} />
                    </motion.div>
                ))}
            </div>

            {/* Quote of the day */}
            <div style={{ marginTop: '40px', padding: '20px', textAlign: 'center', opacity: 0.6, fontStyle: 'italic', fontSize: '0.9rem' }}>
                "Satu botol tidak kita beli, satu pohon sedang berterima kasih."
            </div>
        </div>
    );
};

export default Dashboard;
