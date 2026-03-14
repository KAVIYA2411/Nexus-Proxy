import React from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { Shield, Activity, ListOrdered, Repeat, Settings, LogOut, User, Cpu, ArrowRight } from 'lucide-react';
import clsx from 'clsx';

export const Layout: React.FC = () => {
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = React.useState(false);

    const handleLogout = () => {
        // Show the confirm modal instead of instantly logging out
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setShowLogoutModal(false);
        alert('Logged out successfully.');
        navigate('/login');
    };

    const username = localStorage.getItem('username') || 'Anon';

    const navItems = [
        { name: 'Dashboard', path: '/', icon: Activity },
        { name: 'Proxy & Traffic', path: '/proxy', icon: ListOrdered },
        { name: 'Repeater', path: '/repeater', icon: Repeat },
        { name: 'Intruder', path: '/intruder', icon: Cpu },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <div className="flex flex-col h-screen bg-cyber-black text-cyber-textWhite overflow-hidden">
            {/* Enterprise Top Navigation Bar */}
            <header className="h-14 bg-cyber-dark/80 backdrop-blur-md border-b border-cyber-border flex items-center justify-between px-6 shrink-0 relative z-30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                <Link to="/" className="flex items-center space-x-3 text-white no-underline hover:text-cyber-neonCyan transition-all group">
                    <div className="relative">
                        <div className="absolute inset-0 bg-cyber-neonCyan/20 blur-md rounded-full group-hover:bg-cyber-neonCyan/40 transition-colors"></div>
                        <Shield className="w-6 h-6 text-cyber-neonCyan relative z-10" />
                    </div>
                    <div>
                        <h1 className="text-[16px] font-black tracking-[0.2em] leading-none">NEXUS<span className="text-cyber-neonCyan">PROXY</span></h1>
                        <p className="text-[8px] text-cyber-textGray tracking-[0.3em] uppercase mt-0.5">Enterprise Edition</p>
                    </div>
                </Link>

                <div className="flex items-center space-x-8">
                    <div className="hidden lg:flex items-center space-x-3 border-x border-cyber-border px-8 h-8">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                        <span className="text-cyber-textGray font-mono text-[10px] tracking-widest uppercase items-center flex">Target Scope <ArrowRight className="w-3 h-3 mx-2 text-cyber-border" /></span>
                        <span className="bg-cyber-black border border-cyber-border px-3 py-1 text-[11px] text-cyber-neonCyan font-mono rounded shadow-[inset_0_0_10px_rgba(0,255,255,0.05)]">*.example.com</span>
                    </div>

                    <div className="flex items-center space-x-6">
                        <Link to="/profile" className="flex items-center space-x-3 group disable-outline no-underline px-3 py-1.5 rounded-md hover:bg-cyber-panel border border-transparent hover:border-cyber-border transition-all">
                            <div className="bg-cyber-black p-1.5 rounded border border-cyber-border">
                                <User className="w-4 h-4 text-cyber-textGray group-hover:text-cyber-neonCyan transition-colors" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-cyber-textGray tracking-wider uppercase">Operator</span>
                                <span className="text-xs font-bold text-white font-mono group-hover:text-cyber-neonCyan transition-colors">{username}</span>
                            </div>
                        </Link>

                        <button onClick={handleLogout} className="flex items-center justify-center p-2 text-cyber-textGray hover:text-red-400 hover:bg-red-400/10 transition-colors border border-transparent hover:border-red-500/30 rounded-md group tooltip-trigger">
                            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Slim Sidebar Rail with Hover Expansion */}
                <aside className="w-16 hover:w-64 group bg-cyber-dark/50 backdrop-blur-sm border-r border-cyber-border flex flex-col z-20 shrink-0 transition-all duration-300 overflow-hidden absolute h-[calc(100vh-3.5rem)] sm:relative sm:h-auto shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
                    <nav className="flex-1 py-6 space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        clsx(
                                            'flex items-center px-5 py-3.5 transition-all duration-200 whitespace-nowrap relative',
                                            isActive
                                                ? 'bg-gradient-to-r from-cyber-neonCyan/10 to-transparent text-cyber-neonCyan border-r-4 border-cyber-neonCyan'
                                                : 'text-cyber-textGray hover:text-white hover:bg-cyber-border/20 border-r-4 border-transparent'
                                        )
                                    }
                                    title={item.name}
                                >
                                    <Icon className="w-6 h-6 shrink-0 z-10" />
                                    <span className="ml-5 text-sm font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 flex flex-col bg-cyber-black overflow-hidden relative w-full ml-16 sm:ml-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10">
                    <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-repeat opacity-[0.02] pointer-events-none"></div>
                    <div className="flex-1 overflow-hidden relative z-10">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Hardware/Telemetry Footer */}
            <footer className="h-8 bg-cyber-dark border-t border-cyber-border flex items-center px-6 shrink-0 text-[10px] font-mono justify-between relative z-30 shadow-[0_-4px_24px_rgba(0,0,0,0.5)]">
                <div className="flex items-center space-x-8">
                    <div className="flex items-center text-cyber-neonGreen bg-cyber-neonGreen/10 px-3 py-1 rounded-full border border-cyber-neonGreen/20">
                        <span className="h-2 w-2 rounded-full bg-cyber-neonGreen mr-2 animate-pulse shadow-[0_0_8px_rgba(0,255,0,0.8)]"></span>
                        <span className="font-bold tracking-widest uppercase">System Active</span>
                    </div>
                    <div className="hidden lg:flex items-center space-x-2 text-cyber-textGray">
                        <Activity className="w-3 h-3 text-blue-400" />
                        <span>Core Protocol: <span className="text-white">HTTP/1.1 & WebSocket</span></span>
                    </div>
                    <div className="hidden xl:flex items-center space-x-2 text-cyber-textGray">
                        <Cpu className="w-3 h-3 text-purple-400" />
                        <span>Memory Load: <span className="text-white">2.4 GB / 16.0 GB</span></span>
                    </div>
                </div>

                <div className="flex items-center space-x-6 text-cyber-textGray">
                    <span className="hidden sm:inline-block">Proxy Listener: <span className="text-cyber-neonCyan font-bold tracking-wider">127.0.0.1:8080</span></span>
                    <span className="text-cyber-border">|</span>
                    <span className="tracking-widest uppercase font-bold text-white/50">Nexus Proxy v2.5.0-ENTERPRISE</span>
                </div>
            </footer>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-cyber-panel border border-cyber-border rounded-md shadow-2xl p-6 max-w-sm w-full">
                        <div className="flex items-center space-x-3 text-cyber-neonPink mb-4">
                            <LogOut className="w-6 h-6" />
                            <h3 className="text-lg font-bold uppercase tracking-wider">Terminate Session</h3>
                        </div>
                        <p className="text-cyber-textGray text-sm font-mono mb-8">
                            Are you sure you want to securely close your active proxy session? You will be required to re-authenticate.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="px-4 py-2 border border-cyber-border rounded-sm text-cyber-textGray hover:text-white hover:bg-cyber-border/50 text-xs font-bold uppercase tracking-widest transition-colors"
                            >
                                No, Cancel
                            </button>
                            <button
                                onClick={confirmLogout}
                                className="px-4 py-2 bg-cyber-neonPink/20 text-cyber-neonPink border border-cyber-neonPink rounded-sm hover:bg-cyber-neonPink hover:text-black text-xs font-bold uppercase tracking-widest transition-colors"
                            >
                                Yes, Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

};
