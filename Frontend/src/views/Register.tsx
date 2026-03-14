import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';
import { fetchSigned, API_BASE } from '../utils/api';

export const Register: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const body = JSON.stringify({ username, password });
            const res = await fetchSigned(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
            });

            const data = await res.json();
            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.user.username);
                navigate('/');
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred during registration.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-cyber-black flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-cyber-grid bg-[length:40px_40px] opacity-20 pointer-events-none" />

            {/* Registration Card */}
            <div className="glass-panel w-full max-w-md p-8 relative z-10 border-t-[3px] border-t-cyber-neonGreen animate-fade-in shadow-[0_0_30px_rgba(57,255,20,0.1)]">
                <div className="flex flex-col items-center mb-8">
                    <div className="p-4 bg-cyber-neonGreen/10 rounded-full mb-4 border border-cyber-neonGreen/30">
                        <ShieldCheck className="w-10 h-10 neon-text-green" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-widest text-white">NEXUS<span className="text-cyber-neonGreen">REGISTER</span></h2>
                    <p className="text-cyber-textGray text-sm tracking-widest mt-2 uppercase">Establish Secure Identity</p>
                </div>

                {error && (
                    <div className="bg-cyber-neonPink/20 border border-cyber-neonPink/50 text-cyber-neonPink p-3 rounded flex items-center mb-6 text-sm">
                        <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-5" autoComplete="off">
                    <div className="space-y-2">
                        <label className="text-cyber-textGray text-xs font-mono uppercase tracking-widest flex items-center">
                            <User className="w-3 h-3 mr-2 text-cyber-neonGreen" /> Username
                        </label>
                        <input
                            type="text"
                            required
                            autoComplete="new-password"
                            className="w-full bg-cyber-black/80 border border-cyber-border rounded px-4 py-3 text-white placeholder-cyber-textGray/50 focus:outline-none focus:border-cyber-neonGreen focus:ring-1 focus:ring-cyber-neonGreen transition-all font-mono"
                            placeholder="Assign a handle..."
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-cyber-textGray text-xs font-mono uppercase tracking-widest flex items-center">
                            <Lock className="w-3 h-3 mr-2 text-cyber-neonGreen" /> Password
                        </label>
                        <input
                            type="password"
                            required
                            autoComplete="new-password"
                            className="w-full bg-cyber-black/80 border border-cyber-border rounded px-4 py-3 text-white placeholder-cyber-textGray/50 focus:outline-none focus:border-cyber-neonGreen focus:ring-1 focus:ring-cyber-neonGreen transition-all font-mono"
                            placeholder="••••••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-cyber-textGray text-xs font-mono uppercase tracking-widest flex items-center">
                            <Shield className="w-3 h-3 mr-2 text-cyber-neonGreen" /> Confirm Password
                        </label>
                        <input
                            type="password"
                            required
                            autoComplete="new-password"
                            className="w-full bg-cyber-black/80 border border-cyber-border rounded px-4 py-3 text-white placeholder-cyber-textGray/50 focus:outline-none focus:border-cyber-neonGreen focus:ring-1 focus:ring-cyber-neonGreen transition-all font-mono"
                            placeholder="••••••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 bg-cyber-neonGreen/20 hover:bg-cyber-neonGreen/30 border border-cyber-neonGreen text-cyber-neonGreen font-bold tracking-widest uppercase py-3 rounded transition-all flex items-center justify-center disabled:opacity-50"
                    >
                        {loading ? 'Generating Hash...' : 'Register Identity'}
                    </button>
                </form>

                <div className="mt-8 text-center text-sm">
                    <p className="text-cyber-textGray">
                        Clearance already established?{' '}
                        <Link to="/login" className="text-cyber-neonGreen hover:underline hover:text-white transition-colors">
                            Access Terminal
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};
