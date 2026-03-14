import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Key, Eye, EyeOff, Save, AlertCircle, LogOut, Database } from 'lucide-react';

export const Profile: React.FC = () => {
    const [username, setUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [historyLogs, setHistoryLogs] = useState<any[]>([]);

    useEffect(() => {
        // Load current username from local storage on mount
        const storedUser = localStorage.getItem('username');
        if (storedUser) {
            setUsername(storedUser);
        }

        // Fetch Persistent History Logs from Java DB
        import('../utils/api').then(({ fetchSigned }) => {
            fetchSigned('/api/logs/history').then(res => res.json()).then(data => {
                if (Array.isArray(data)) {
                    setHistoryLogs(data);
                }
            }).catch(console.error);
        });
    }, []);

    const handleSave = async () => {
        setMessage({ text: '', type: '' });

        if (newPassword && newPassword !== confirmPassword) {
            setMessage({ text: 'Passwords do not match.', type: 'error' });
            return;
        }

        setIsSaving(true);

        try {
            const { fetchSigned } = await import('../utils/api');
            const response = await fetchSigned('/api/auth/update-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ newPassword })
            });

            if (response.status === 401) {
                setMessage({ text: 'Session expired or user deleted. Please log out and register/login again.', type: 'error' });
                setIsSaving(false);
                return;
            }

            const data = await response.json();

            if (data.success) {
                // Update local storage if username changed
                localStorage.setItem('username', username);
                setMessage({ text: 'Profile updated successfully!', type: 'success' });
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setMessage({ text: data.message || 'Failed to update profile.', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Network error. Failed to update profile.', type: 'error' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <div className="p-6 h-full overflow-auto bg-cyber-black text-cyber-textWhite flex flex-col items-center">

                <div className="w-full max-w-2xl bg-cyber-panel border border-cyber-border rounded-md mt-10">
                    {/* Header */}
                    <div className="bg-cyber-dark px-6 py-4 border-b border-cyber-border flex items-center space-x-3">
                        <div className="p-2 bg-cyber-black rounded-md border border-cyber-border">
                            <User className="w-6 h-6 text-cyber-neonCyan" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold tracking-wider">USER PROFILE</h2>
                            <p className="text-cyber-textGray text-xs font-mono mt-0.5">Manage authentication credentials</p>
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="p-6 space-y-6">

                        {message.text && (
                            <div className={`p-3 rounded-sm flex items-center text-sm font-mono border ${message.type === 'error' ? 'bg-red-900/20 border-red-900/50 text-red-400' : 'bg-green-900/20 border-green-900/50 text-green-400'}`}>
                                <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                                {message.text}
                            </div>
                        )}

                        {/* Username Field */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-cyber-textGray uppercase tracking-wider flex items-center">
                                <Shield className="w-3 h-3 mr-1.5" /> Identity (Username)
                            </label>
                            <input
                                type="text"
                                value={username}
                                autoComplete="off"
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-cyber-black border border-cyber-border p-2.5 rounded-sm text-white font-mono text-sm focus:border-cyber-neonCyan outline-none transition-colors"
                            />
                        </div>

                        <div className="h-px bg-cyber-border w-full my-4"></div>

                        {/* Password Fields */}
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-cyber-textGray uppercase tracking-wider flex items-center">
                                    <Key className="w-3 h-3 mr-1.5" /> Modify Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={newPassword}
                                        autoComplete="new-password"
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter new password..."
                                        className="w-full bg-cyber-black border border-cyber-border p-2.5 rounded-sm text-white font-mono text-sm focus:border-cyber-neonCyan outline-none transition-colors pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-textGray hover:text-white transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-cyber-textGray uppercase tracking-wider flex items-center">
                                    Confirm New Password
                                </label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    autoComplete="new-password"
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-type new password..."
                                    className="w-full bg-cyber-black border border-cyber-border p-2.5 rounded-sm text-white font-mono text-sm focus:border-cyber-neonCyan outline-none transition-colors"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Footer / Actions */}
                    <div className="bg-cyber-dark px-6 py-4 border-t border-cyber-border flex justify-between items-center z-10">
                        <button
                            type="button"
                            onClick={() => {
                                localStorage.removeItem('token');
                                localStorage.removeItem('username');
                                navigate('/login');
                            }}
                            className="flex items-center text-cyber-textGray hover:text-white transition-colors text-xs font-bold uppercase tracking-widest px-4 py-2 border border-cyber-border rounded-sm hover:bg-cyber-border/50"
                        >
                            <LogOut className="w-4 h-4 mr-2" /> Switch Account
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className={`flex items-center px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors ${isSaving
                                ? 'bg-cyber-border text-cyber-textGray cursor-not-allowed'
                                : 'bg-cyber-neonCyan/10 text-cyber-neonCyan border border-cyber-neonCyan hover:bg-cyber-neonCyan hover:text-black'
                                }`}
                        >
                            {isSaving ? 'Processing...' : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
                        </button>
                    </div>
                </div>

            </div>

            {/* Database Permanent History View */}
            <div className="w-full max-w-4xl mx-auto flex-1 mt-6 flex flex-col min-h-0 bg-cyber-panel border border-cyber-border rounded overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                <div className="bg-cyber-dark px-6 py-4 border-b border-cyber-border z-10">
                    <h1 className="text-sm font-black text-white tracking-[0.2em] uppercase flex items-center">
                        <Database className="w-5 h-5 mr-3 text-cyber-neonCyan" /> Persistent Proxy History (PostgreSQL DB)
                    </h1>
                    <p className="text-[10px] text-cyber-textGray mt-1 uppercase tracking-widest font-mono">
                        Permanent Record of your {historyLogs.length} intercepted packets
                    </p>
                </div>

                <div className="flex-1 overflow-auto bg-cyber-black p-4">
                    <table className="w-full text-left text-[11px] font-mono whitespace-nowrap">
                        <thead className="text-cyber-neonCyan sticky top-0 bg-cyber-black shadow-md z-10 border-b border-cyber-border">
                            <tr>
                                <th className="px-4 py-3 font-bold uppercase tracking-widest">Time</th>
                                <th className="px-4 py-3 font-bold uppercase tracking-widest">Method</th>
                                <th className="px-4 py-3 font-bold uppercase tracking-widest">URL</th>
                                <th className="px-4 py-3 font-bold uppercase tracking-widest">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historyLogs.map(log => (
                                <tr key={log.id} className="border-b border-cyber-border border-opacity-30 hover:bg-cyber-neonCyan hover:bg-opacity-5 transition-colors cursor-pointer">
                                    <td className="px-4 py-3 text-cyber-textGray">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                    <td className="px-4 py-3 font-bold text-cyber-neonGreen">{log.method}</td>
                                    <td className="px-4 py-3 text-white truncate max-w-sm" title={log.url}>{log.url}</td>
                                    <td className={`px-4 py-3 ${log.responseStatusCode >= 400 ? 'text-red-500' : 'text-blue-400'}`}>
                                        {log.responseStatusCode || 'N/A'}
                                    </td>
                                </tr>
                            ))}
                            {historyLogs.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-4 py-10 text-center text-cyber-textGray italic">
                                        No database packet logs found. Ensure you are connected to the proxy.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};
