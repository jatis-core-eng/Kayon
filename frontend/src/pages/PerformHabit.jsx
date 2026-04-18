import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Check, Download, ArrowLeft, RefreshCw } from 'lucide-react';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';

const PerformHabit = () => {
    const { habitId } = useParams();
    const { token, user } = useAuth();
    const navigate = useNavigate();
    
    const [habit, setHabit] = useState(null);
    const [step, setStep] = useState(1); // 1: Capture, 2: Impact Card
    const [capturedImage, setCapturedImage] = useState(null);
    const [impactData, setImpactData] = useState(null);
    const [loading, setLoading] = useState(false);
    
    const videoRef = useRef(null);
    const fileInputRef = useRef(null);
    const cardRef = useRef(null);

    useEffect(() => {
        axios.get('http://localhost:5000/api/habits').then(res => {
            const h = res.data.find(h => h.id === habitId);
            setHabit(h);
        });
    }, [habitId]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera access denied", err);
            alert("Mohon izinkan akses kamera atau gunakan fitur upload.");
        }
    };

    const capturePhoto = () => {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
        setCapturedImage(canvas.toDataURL('image/jpeg'));
        
        // Stop camera stream
        const stream = videoRef.current.srcObject;
        stream.getTracks().forEach(track => track.stop());
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCapturedImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const submitHabit = async () => {
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/habits/track', {
                habitId,
                photoData: capturedImage
            }, {
                headers: { 'x-auth-token': token }
            });
            setImpactData(res.data.impact);
            setStep(2);
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#2d6a4f', '#52b788', '#95d5b2']
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const downloadCard = () => {
        if (cardRef.current === null) return;
        toPng(cardRef.current, { cacheBust: true })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `kayon-impact-${habitId}.png`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => console.error(err));
    };

    if (!habit) return <div className="container">Loading...</div>;

    return (
        <div className="container" style={{ padding: '20px 20px 100px 20px' }}>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', cursor: 'pointer' }}>
                <ArrowLeft size={20} /> Kembali
            </button>

            <AnimatePresence mode="wait">
                {step === 1 ? (
                    <motion.div 
                        key="step1"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                    >
                        <h2 style={{ marginBottom: '10px' }}>{habit.icon} {habit.name}</h2>
                        <p style={{ color: 'var(--light-green)', marginBottom: '30px' }}>Ambil foto atau upload bukti kegiatanmu untuk mendapatkan badge.</p>

                        {!capturedImage ? (
                            <div className="glass-card" style={{ overflow: 'hidden', position: 'relative', marginBottom: '20px' }}>
                                <video ref={videoRef} autoPlay playsInline style={{ width: '100%', display: 'block', background: '#000', aspectRatio: '1/1', objectFit: 'cover' }} />
                                {!videoRef.current?.srcObject && (
                                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                                        <button onClick={startCamera} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Camera size={20} /> Aktifkan Kamera
                                        </button>
                                        <button onClick={() => fileInputRef.current.click()} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Upload size={20} /> Upload Foto
                                        </button>
                                        <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleFileUpload} />
                                    </div>
                                )}
                                {videoRef.current?.srcObject && (
                                    <button 
                                        onClick={capturePhoto} 
                                        style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', width: '60px', height: '60px', borderRadius: '50%', border: '4px solid white', background: 'transparent' }}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="glass-card" style={{ overflow: 'hidden', position: 'relative', marginBottom: '20px' }}>
                                <img src={capturedImage} style={{ width: '100%', display: 'block', aspectRatio: '1/1', objectFit: 'cover' }} />
                                <button onClick={() => setCapturedImage(null)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', padding: '8px', borderRadius: '50%' }}>
                                    <RefreshCw size={20} />
                                </button>
                            </div>
                        )}

                        <button 
                            disabled={!capturedImage || loading} 
                            onClick={submitHabit} 
                            className="btn-primary" 
                            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', opacity: capturedImage ? 1 : 0.5 }}
                        >
                            {loading ? 'Processing...' : <><Check size={20} /> Verifikasi Kegiatan</>}
                        </button>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="step2"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🌟</div>
                            <h2>Impact Created!</h2>
                            <p style={{ color: 'var(--light-green)' }}>Kamu hebat! {habit.name} berhasil tercatat.</p>
                        </div>

                        {/* Impact Card (Square Twibbon) */}
                        <div style={{ padding: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '30px', margin: '0 auto', maxWidth: '350px' }}>
                            <div ref={cardRef} style={{ width: '100%', aspectRatio: '1/1', position: 'relative', overflow: 'hidden', borderRadius: '20px', background: '#000' }}>
                                <img src={capturedImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                
                                {/* Overlay Gradient */}
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 60%, rgba(27, 67, 50, 0.9))' }}></div>
                                
                                {/* Twibbon Elements */}
                                <div style={{ position: 'absolute', top: '20px', left: '20px', background: 'var(--accent-green)', color: 'var(--primary-deep)', padding: '5px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                    #EarthDayChallenge
                                </div>
                                <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px' }}>
                                    <h4 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '5px' }}>{habit.name}</h4>
                                    <p style={{ color: 'var(--light-green)', fontSize: '0.85rem' }}>
                                        Telah mengurangi {habit.co2} kg CO₂ untuk bumi 🌍
                                    </p>
                                    <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.65rem' }}>
                                        <span style={{ fontWeight: 'bold', color: 'var(--accent-green)' }}>Kayon</span> | Eco-Habit Tracker
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* New Badge Unlock Notification */}
                        {(impactData.habitsCount === 15 || impactData.habitsCount === 61) && (
                            <motion.div 
                                style={{ background: 'var(--primary-green)', padding: '15px', borderRadius: '15px', marginTop: '20px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid var(--accent-green)' }}
                                initial={{ x: -50, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <div style={{ fontSize: '2rem' }}>{impactData.badge.split(' ')[0]}</div>
                                <div>
                                    <p style={{ fontSize: '0.7rem' }}>New Badge Unlocked!</p>
                                    <h3 style={{ fontSize: '1rem' }}>{impactData.badge.split(' ').slice(1).join(' ')}</h3>
                                </div>
                            </motion.div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '30px' }}>
                            <button onClick={downloadCard} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <Download size={20} /> Simpan
                            </button>
                            <button onClick={() => navigate('/dashboard')} className="btn-primary">
                                Selesai
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PerformHabit;
