import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Activity, Wifi, Zap, Server, Database, GlobeLock, Cpu } from 'lucide-react';
import { API_BASE } from '../utils/api';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

// Generate initial mock data for charts
const generateInitialData = () => {
    return Array.from({ length: 30 }).map((_, i) => ({
        time: i,
        requests: Math.floor(Math.random() * 50) + 10,
        bandwidth: Math.floor(Math.random() * 200) + 50
    }));
};

export const Dashboard: React.FC = () => {
    const [threats, setThreats] = useState<any[]>([]);
    const [selectedThreat, setSelectedThreat] = useState<any | null>(null);
    const [chartData, setChartData] = useState(generateInitialData());
    const [uptime, setUptime] = useState(0);
    const ws = useRef<WebSocket | null>(null);

    // Live Chart Simulation
    useEffect(() => {
        const interval = setInterval(() => {
            setChartData(prev => {
                const newData = [...prev.slice(1)];
                const lastTime = prev[prev.length - 1].time;
                newData.push({
                    time: lastTime + 1,
                    requests: Math.floor(Math.random() * 80) + 10,
                    bandwidth: Math.floor(Math.random() * 400) + 50
                });
                return newData;
            });
            setUptime(prev => prev + 1);
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        let reconnectInterval: ReturnType<typeof setTimeout>;

        const connect = () => {
            if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
                return;
            }

            const wsUrl = API_BASE.replace(/^http/, 'ws');
            ws.current = new WebSocket(wsUrl);

            ws.current.onmessage = (event) => {
                try {
                    const { type, payload } = JSON.parse(event.data);
                    if (type === 'vulnerability_detected') {
                        setThreats(prev => [payload, ...prev].slice(0, 50));
                    }
                } catch (e) {
                    console.error(e);
                }
            };

            ws.current.onclose = () => {
                reconnectInterval = setTimeout(connect, 3000);
            };

            ws.current.onerror = () => {
                // silently handle
            };
        };

        connect();

        return () => {
            clearTimeout(reconnectInterval);
            if (ws.current) {
                ws.current.onclose = null;
                if (ws.current.readyState === WebSocket.OPEN) {
                    ws.current.close();
                }
            }
        };
    }, []);

    // Format Uptime
    const formatUptime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="p-4 lg:p-6 h-full overflow-auto bg-cyber-black text-cyber-textWhite flex flex-col space-y-4 lg:space-y-6">

            {/* Header / Hero Section */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-cyber-border/50 pb-4 shrink-0 gap-4">
                <div>
                    <h1 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyber-neonCyan to-blue-500 uppercase flex items-center">
                        <GlobeLock className="w-6 h-6 mr-3 text-cyber-neonCyan" /> SOC Telemetry Hub
                    </h1>
                    <p className="text-cyber-textGray text-xs mt-1 tracking-widest uppercase ml-9">Global Proxy Network & Intrusion Detection</p>
                </div>

                <div className="flex space-x-6 text-right">
                    <div className="hidden md:block">
                        <p className="text-cyber-textGray text-[10px] tracking-widest uppercase mb-1">Session Uptime</p>
                        <p className="text-white font-mono text-lg font-bold">{formatUptime(uptime)}</p>
                    </div>
                    <div>
                        <p className="text-cyber-textGray text-[10px] tracking-widest uppercase mb-1">Engine Status</p>
                        <div className="flex items-center space-x-2">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                            <span className="text-emerald-400 font-mono text-sm font-bold uppercase tracking-wider">Online</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Active Handshakes", val: (42 + (uptime % 10)).toString(), icon: Wifi, color: "text-blue-400", border: "border-blue-900", glow: "shadow-[0_0_15px_rgba(59,130,246,0.15)]" },
                    { label: "Packets Dropped", val: (1128 + Math.floor(uptime / 3)).toLocaleString(), icon: ShieldAlert, color: "text-red-400", border: "border-red-900", glow: "shadow-[0_0_15px_rgba(248,113,113,0.1)]" },
                    { label: "Avg Latency", val: `${Math.floor(Math.random() * 10) + 24}ms`, icon: Zap, color: "text-emerald-400", border: "border-emerald-900", glow: "shadow-[0_0_15px_rgba(16,185,129,0.1)]" },
                    { label: "Data Processed", val: `${(1.2 + (uptime * 0.01)).toFixed(2)} GB`, icon: Database, color: "text-purple-400", border: "border-purple-900", glow: "shadow-[0_0_15px_rgba(168,85,247,0.1)]" }
                ].map((stat, i) => (
                    <div key={i} className={`bg-cyber-panel/50 p-4 border border-cyber-border rounded-lg relative overflow-hidden group ${stat.glow} transition-all duration-500 hover:bg-cyber-panel`}>
                        <div className={`absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity`}>
                            <stat.icon className={`w-12 h-12 ${stat.color} filter blur-[2px]`} />
                        </div>
                        <p className="text-cyber-textGray text-[10px] font-bold uppercase tracking-widest mb-1 relative z-10">{stat.label}</p>
                        <p className={`text-2xl lg:text-3xl font-black font-mono relative z-10 ${stat.color}`}>{stat.val}</p>
                    </div>
                ))}
            </div>

            {/* Main Content Split: Charts & Feed */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-[400px]">

                {/* Visualizations (Left, 2 cols) */}
                <div className="xl:col-span-2 flex flex-col space-y-6">
                    {/* Live Throughput Graph */}
                    <div className="bg-cyber-panel border border-cyber-border rounded-lg flex flex-col flex-1 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]">
                        <div className="bg-cyber-dark/80 px-5 py-3 border-b border-cyber-border flex justify-between items-center rounded-t-lg">
                            <h3 className="text-xs font-bold text-cyber-textWhite uppercase tracking-widest flex items-center gap-2">
                                <Activity className="w-4 h-4 text-cyber-neonCyan" /> Network Throughput (Ops/sec)
                            </h3>
                            <span className="text-[10px] text-cyber-neonCyan px-2 py-0.5 border border-cyber-neonCyan/30 rounded bg-cyber-neonCyan/10">LIVE SYNCHRONIZATION</span>
                        </div>
                        <div className="p-4 flex-1 w-full relative min-h-[250px]">
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorBandwidth" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0ff" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#0ff" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                    <XAxis dataKey="time" hide />
                                    <YAxis stroke="#4b5563" tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#000', border: '1px solid #1f2937', borderRadius: '4px', fontFamily: 'monospace', fontSize: '11px' }}
                                        itemStyle={{ color: '#0ff' }}
                                    />
                                    <Area type="monotone" dataKey="bandwidth" stroke="#0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorBandwidth)" isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Infrastructure Status */}
                    <div className="grid grid-cols-2 gap-4 h-32 shrink-0">
                        <div className="bg-cyber-panel border border-cyber-border rounded-lg p-4 flex flex-col justify-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="p-3 bg-cyber-dark border border-cyber-border rounded text-purple-400">
                                    <Server className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest font-bold">Proxy Node Cluster</p>
                                    <p className="text-white font-mono text-lg font-bold ml-1 tracking-wider">3 / 3 Healthy</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-cyber-panel border border-cyber-border rounded-lg p-4 flex flex-col justify-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="p-3 bg-cyber-dark border border-cyber-border rounded text-orange-400">
                                    <Cpu className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest font-bold">CPU Utilization</p>
                                    <div className="flex items-center gap-2 ml-1 mt-1">
                                        <div className="h-1.5 w-24 bg-cyber-dark rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-400 w-[34%]"></div>
                                        </div>
                                        <span className="text-white font-mono text-xs hidden sm:block">34%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Threat Feed (Right, 1 col) */}
                <div className="bg-cyber-panel border border-cyber-border rounded-lg flex flex-col shadow-lg overflow-hidden">
                    <div className="bg-cyber-dark/80 px-5 py-3 border-b border-cyber-border flex justify-between items-center rounded-t-lg">
                        <h3 className="text-xs font-bold text-cyber-textWhite uppercase tracking-widest flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-cyber-neonPink" /> Active Threats
                        </h3>
                        <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto bg-cyber-black p-2 space-y-2">
                        {/* Static/Simulated Mock Threats to look busy if WS is empty */}
                        {[
                            { time: "Just Now", sev: "CRITICAL", title: "SQL Injection Attempt", ip: "192.168.1.44" },
                            { time: "2 min ago", sev: "HIGH", title: "Malicious Payload Blocked", ip: "10.0.0.12" },
                            { time: "5 min ago", sev: "WARNING", title: "Anomalous Header Size", ip: "172.16.2.9" },
                            { time: "12 min ago", sev: "HIGH", title: "Cross-Site Scripting (XSS)", ip: "192.168.1.105" },
                            { time: "18 min ago", sev: "CRITICAL", title: "Reverse Shell Attempt", ip: "10.0.8.22" },
                            { time: "22 min ago", sev: "WARNING", title: "Rate Limit Exceeded", ip: "10.0.8.22" },
                            { time: "41 min ago", sev: "HIGH", title: "Unauthorized Access Try", ip: "192.168.1.44" },
                        ].map((t, i) => (
                            <div key={i} className="bg-cyber-dark/50 border border-cyber-border hover:border-cyber-border/80 transition-colors p-3 rounded text-xs flex flex-col gap-2 relative group cursor-pointer" onClick={() => setSelectedThreat(t)}>
                                <div className="absolute inset-0 bg-cyber-neonCyan/0 group-hover:bg-cyber-neonCyan/5 transition-colors rounded pointer-events-none"></div>
                                <div className="flex justify-between items-center relative z-10">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold tracking-wider ${t.sev === 'CRITICAL' ? 'bg-red-900/40 text-red-400 border border-red-900' :
                                        t.sev === 'HIGH' ? 'bg-orange-900/40 text-orange-400 border border-orange-900' :
                                            'bg-yellow-900/40 text-yellow-400 border border-yellow-900'
                                        }`}>{t.sev}</span>
                                    <span className="text-cyber-textGray font-mono">{t.time}</span>
                                </div>
                                <div className="text-white font-bold relative z-10 group-hover:text-cyber-neonCyan transition-colors">{t.title}</div>
                                <div className="text-cyber-textGray font-mono text-[10px] flex justify-between relative z-10">
                                    <span>SRC: {t.ip}</span>
                                    <button className="text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 group-hover:translate-x-1 duration-200">
                                        Inspect <ShieldAlert className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Threat Detail Modal */}
            {selectedThreat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-12 animate-in fade-in zoom-in duration-200">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedThreat(null)}></div>
                    <div className="relative bg-cyber-black border border-cyber-border rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)] w-full max-w-4xl max-h-full flex flex-col overflow-hidden">

                        {/* Modal Header */}
                        <div className="bg-cyber-dark px-6 py-4 border-b border-cyber-border flex items-center justify-between shrink-0">
                            <div className="flex items-center space-x-4">
                                <div className={`p-2 rounded-full ${selectedThreat.sev === 'CRITICAL' ? 'bg-red-900/40 text-red-400 border border-red-900' :
                                    selectedThreat.sev === 'HIGH' ? 'bg-orange-900/40 text-orange-400 border border-orange-900' :
                                        'bg-yellow-900/40 text-yellow-400 border border-yellow-900'
                                    }`}>
                                    <ShieldAlert className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-white font-black text-xl tracking-wider">{selectedThreat.title}</h2>
                                    <p className="text-cyber-textGray text-xs font-mono mt-1 flex gap-4">
                                        <span>Incident ID: <span className="text-cyber-neonCyan">INC-{Math.random().toString(36).substring(2, 10).toUpperCase()}</span></span>
                                        <span>Timestamp: <span className="text-white">{new Date().toISOString()}</span></span>
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedThreat(null)} className="text-cyber-textGray hover:text-white p-2">
                                <Activity className="w-5 h-5 rotate-45" /> {/* Makeshift close icon */}
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">

                            {/* Threat Context Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-border">
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest mb-1">Source IP</p>
                                    <p className="text-red-400 font-mono text-sm">{selectedThreat.ip}</p>
                                </div>
                                <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-border">
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest mb-1">Target EndPoint</p>
                                    <p className="text-cyber-neonCyan font-mono text-sm">/api/v1/auth/login</p>
                                </div>
                                <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-border">
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest mb-1">Severity</p>
                                    <p className="text-white font-mono text-sm">{selectedThreat.sev}</p>
                                </div>
                                <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-border">
                                    <p className="text-[10px] text-cyber-textGray uppercase tracking-widest mb-1">Action Taken</p>
                                    <p className="text-emerald-400 font-mono text-sm font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> PACKET DROPPED</p>
                                </div>
                            </div>

                            {/* Raw Packet Dump */}
                            <div className="bg-[#0f111a] border border-cyber-border rounded-md overflow-hidden flex flex-col">
                                <div className="bg-cyber-dark px-4 py-2 border-b border-cyber-border flex justify-between items-center text-xs">
                                    <span className="font-bold text-cyber-textGray uppercase tracking-widest">Intercepted Request Dump</span>
                                    <span className="font-mono text-[9px] text-blue-400">TCP stream 0 eq 42</span>
                                </div>
                                <div className="p-4 font-mono text-xs text-green-300/80 leading-relaxed whitespace-pre-wrap flex gap-4">
                                    <div className="text-cyber-border select-none border-r border-cyber-border pr-4 text-right">
                                        1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9
                                    </div>
                                    <div>
                                        <span className="text-purple-400">POST</span> <span className="text-blue-400">/api/v1/auth/login</span> HTTP/1.1<br />
                                        <span className="text-cyber-textGray">Host:</span> api.example.com<br />
                                        <span className="text-cyber-textGray">User-Agent:</span> Mozilla/5.0 (Windows NT 10.0; Win64; x64)<br />
                                        <span className="text-cyber-textGray">Accept:</span> application/json<br />
                                        <span className="text-cyber-textGray">Content-Type:</span> application/json<br />
                                        <span className="text-cyber-textGray">Content-Length:</span> 145<br />
                                        <br />
                                        {`{`} "username": "admin", "password": <span className="bg-red-900/40 text-red-400 underline decoration-red-500/50">" ' OR 1=1 -- "</span> {`}`}
                                    </div>
                                </div>
                            </div>

                            {/* AI Mitigation Suggestions */}
                            <div className="border border-blue-900/50 bg-blue-900/10 rounded-md p-4 flex gap-4">
                                <GlobeLock className="w-8 h-8 text-blue-400 shrink-0" />
                                <div>
                                    <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-2">Nexus Engine Heuristics</h4>
                                    <p className="text-cyber-textGray text-xs leading-relaxed mb-4">
                                        The advanced heuristics engine detected a classic SQL Injection pattern within the JSON payload body.
                                        The malicious string <code>' OR 1=1 --</code> attempts to bypass authentication constraints.
                                    </p>
                                    <div className="flex gap-3">
                                        <button className="bg-blue-500/20 hover:bg-blue-500 border border-blue-500/50 text-blue-400 hover:text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                                            Blacklist IP
                                        </button>
                                        <button className="bg-cyber-dark hover:bg-cyber-border border border-cyber-border text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                                            Export PCAP Sync
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};
