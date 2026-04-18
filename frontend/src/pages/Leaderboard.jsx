import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Trophy, ArrowLeft, User, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Leaderboard = () => {
    const { token, user } = useAuth();
    const [leaderboard, setLeaderboard] = useState([]);
    const [userStats, setUserStats] = useState({ rank: null, percentile: 0 });
    const navigate = useNavigate();

    useEffect(() => {
        axios.get('http://localhost:5000/api/leaderboard', {
            headers: { 'x-auth-token': token }
        }).then(res => {
            setLeaderboard(res.data.leaderboard);
            setUserStats(res.data.userStats);
        });
    }, [token]);

    return (
        <div className="container" style={{ padding: '20px 20px 100px 20px' }}>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', cursor: 'pointer' }}>
                <ArrowLeft size={20} /> Kembali
            </button>

            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <Trophy size={48} style={{ color: '#FFD700', marginBottom: '10px' }} />
                <h2 style={{ fontSize: '2rem' }}>Pahlawan Bumi</h2>
                <p style={{ color: 'var(--light-green)' }}>Top 50 kontributor reduksi karbon</p>
            </div>

            {/* My Rank Stats */}
            {userStats.rank && (
                <motion.div 
                    className="glass-card" 
                    style={{ padding: '20px', marginBottom: '30px', border: '2px solid var(--accent-green)', background: 'rgba(82, 183, 136, 0.1)' }}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>Peringkat Kamu</p>
                            <h3 style={{ fontSize: '1.5rem' }}>#{userStats.rank}</h3>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--accent-green)', fontWeight: 'bold' }}>
                                <TrendingUp size={18} /> {userStats.percentile}%
                            </div>
                            <p style={{ fontSize: '0.7rem', opacity: 0.8 }}>Lebih baik dari pengguna lain</p>
                        </div>
                    </div>
                    <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--light-green)' }}>
                        "Kamu lebih baik dari {userStats.percentile}% pengguna lain. Teruslah beraksi!"
                    </p>
                </motion.div>
            )}

            {/* List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {leaderboard.map((item, index) => (
                    <div 
                        key={item.id} 
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '15px', 
                            padding: '12px 15px', 
                            borderRadius: '15px', 
                            background: item.id === user?.id ? 'rgba(82, 183, 136, 0.2)' : 'rgba(255,255,255,0.05)',
                            border: item.id === user?.id ? '1px solid var(--accent-green)' : '1px solid transparent'
                        }}
                    >
                        <div style={{ width: '30px', fontWeight: 'bold', color: index < 3 ? '#FFD700' : 'rgba(255,255,255,0.5)' }}>
                            {index + 1}
                        </div>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--glass-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={20} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ fontSize: '0.95rem' }}>{item.username}</h4>
                            <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>{item.habitsCount} habits</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 'bold', color: 'var(--accent-green)' }}>{item.totalCo2}</div>
                            <div style={{ fontSize: '0.65rem', opacity: 0.5 }}>kg CO₂</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Leaderboard;
