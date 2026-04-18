import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { TreePine } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }
        try {
            await register(formData);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', justifyContent: 'center', padding: '40px 20px' }}>
            <motion.div 
                className="glass-card" 
                style={{ padding: '40px' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                    <TreePine size={40} style={{ color: 'var(--accent-green)', marginBottom: '10px' }} />
                    <h2 style={{ fontSize: '2rem' }}>Create Account</h2>
                </div>

                {error && <p style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: '15px' }}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <label>Full Name</label>
                    <input name="fullName" type="text" className="input-field" placeholder="John Doe" onChange={handleChange} required />
                    
                    <label>Email</label>
                    <input name="email" type="email" className="input-field" placeholder="john@example.com" onChange={handleChange} required />
                    
                    <label>User Name</label>
                    <input name="username" type="text" className="input-field" placeholder="johndoe" onChange={handleChange} required />
                    
                    <label>Password</label>
                    <input name="password" type="password" className="input-field" placeholder="••••••••" onChange={handleChange} required />
                    
                    <label>Confirm Password</label>
                    <input name="confirmPassword" type="password" className="input-field" placeholder="••••••••" onChange={handleChange} required />
                    
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                        Register
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '20px', color: 'rgba(255,255,255,0.7)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--accent-green)', textDecoration: 'none' }}>Sign In</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
