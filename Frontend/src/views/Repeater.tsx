import React, { useState, useEffect } from 'react';
import { Play, ArrowRight, RotateCcw, Activity } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store/store';
import { setRepeaterDraft } from '../store/slices/proxySlice';

export const Repeater: React.FC = () => {
    const dispatch = useDispatch();
    const repeaterDraft = useSelector((state: RootState) => state.proxy.repeaterDraft);

    const [requestMethod, setRequestMethod] = useState('GET');
    const [requestUrl, setRequestUrl] = useState('https://api.example.com/v1/users');
    const [requestHeaders, setRequestHeaders] = useState('Host: api.example.com\nUser-Agent: NexusProxy/1.0\nAccept: application/json');
    const [requestBody, setRequestBody] = useState('');

    useEffect(() => {
        if (repeaterDraft) {
            setRequestMethod(repeaterDraft.method);
            setRequestUrl(repeaterDraft.url);

            let hdrs = '';
            Object.entries(repeaterDraft.headers || {}).forEach(([k, v]) => {
                hdrs += `${k}: ${v}\n`;
            });
            setRequestHeaders(hdrs.trim());
            setRequestBody(typeof repeaterDraft.body === 'string' ? repeaterDraft.body : JSON.stringify(repeaterDraft.body, null, 2));

            dispatch(setRepeaterDraft(null));
        }
    }, [repeaterDraft, dispatch]);

    const [response, setResponse] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        setLoading(true);
        try {
            // In a real proxy, we'd send this to the backend to perform the request from the proxy
            // For demo, we'll simulate a response
            setTimeout(() => {
                setResponse({
                    status: 200,
                    headers: 'Content-Type: application/json\nServer: nginx',
                    body: JSON.stringify({ success: true, data: { users: [] } }, null, 2),
                    time: '124ms'
                });
                setLoading(false);
            }, 600);
        } catch (e) {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col flex-1 h-full overflow-hidden bg-cyber-black text-cyber-textWhite">

            {/* Enterprise Telemetry Header */}
            <div className="h-12 border-b border-cyber-border/50 bg-gradient-to-r from-cyber-dark to-cyber-black flex items-center justify-between px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)] z-20">
                <div className="flex items-center gap-4">
                    <h2 className="text-sm font-black text-white tracking-[0.2em] uppercase flex items-center">
                        <RotateCcw className="w-5 h-5 mr-3 text-cyber-neonGreen" /> Advanced Repeater
                    </h2>
                    <div className="h-4 w-px bg-cyber-border/50"></div>
                    <span className="text-[10px] text-cyber-neonGreen font-mono border border-cyber-neonGreen/20 bg-cyber-neonGreen/5 px-2 py-0.5 rounded uppercase tracking-widest hidden sm:flex">
                        State: Ready
                    </span>
                </div>

                <button
                    onClick={handleSend}
                    disabled={loading}
                    className={`h-8 px-6 text-[10px] font-black tracking-widest uppercase rounded shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center ${loading ? 'bg-cyber-neonGreen text-black hover:bg-emerald-500 border-none animate-pulse' : 'bg-transparent text-cyber-neonGreen border border-cyber-neonGreen hover:bg-cyber-neonGreen hover:text-black'}`}
                >
                    {loading ? 'Transmitting...' : <><Play className="w-3.5 h-3.5 mr-2" /> Execute Request</>}
                </button>
            </div>

            {/* Main Split Interface */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Panel: Request Configuration */}
                <div className="w-1/2 flex flex-col border-r border-cyber-border bg-[#08080c] relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/5 via-transparent to-transparent pointer-events-none"></div>

                    <div className="bg-cyber-dark/80 backdrop-blur-md px-4 py-2 border-b border-cyber-border flex items-center shrink-0 z-10 shadow-sm">
                        <span className="text-[10px] font-bold text-cyber-textGray uppercase tracking-widest pl-2">Request Origin Payload</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4 custom-scrollbar relative z-10">

                        <div className="flex space-x-2 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] bg-cyber-black rounded p-1 border border-cyber-border/50">
                            <select
                                value={requestMethod}
                                onChange={e => setRequestMethod(e.target.value)}
                                className="bg-cyber-dark border-none text-cyber-neonCyan p-2 rounded-sm font-mono text-[11px] font-bold focus:ring-1 focus:ring-cyber-neonCyan outline-none uppercase cursor-pointer"
                            >
                                {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'].map(m => (
                                    <option key={m}>{m}</option>
                                ))}
                            </select>
                            <input
                                value={requestUrl}
                                onChange={e => setRequestUrl(e.target.value)}
                                placeholder="Target URL Endpoint..."
                                className="flex-1 bg-transparent border-none text-white/90 p-2 font-mono text-[11px] focus:ring-0 outline-none placeholder:text-cyber-textGray/50"
                            />
                        </div>

                        <div className="flex-1 flex flex-col space-y-1.5 min-h-[150px]">
                            <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Raw Headers</label>
                            <textarea
                                value={requestHeaders}
                                onChange={e => setRequestHeaders(e.target.value)}
                                className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-purple-400 p-4 rounded text-[11px] font-mono resize-none focus:border-purple-400/50 outline-none leading-relaxed shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)] hover:border-cyber-border transition-colors"
                            />
                        </div>

                        <div className="flex-1 flex flex-col space-y-1.5 min-h-[200px]">
                            <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Body Payload</label>
                            <textarea
                                value={requestBody}
                                onChange={e => setRequestBody(e.target.value)}
                                className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-cyber-neonCyan p-4 rounded text-[11px] font-mono resize-none focus:border-cyber-neonCyan/50 outline-none leading-relaxed shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)] hover:border-cyber-border transition-colors placeholder:text-cyber-textGray/30"
                                placeholder="Request body parameters or raw JSON..."
                            />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Response Inspector */}
                <div className="w-1/2 flex flex-col bg-[#050508] relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-900/5 via-transparent to-transparent pointer-events-none"></div>

                    <div className="bg-cyber-dark/80 backdrop-blur-md px-4 py-2 border-b border-cyber-border flex items-center justify-between shrink-0 z-10 shadow-sm">
                        <span className="text-[10px] font-bold text-cyber-textGray uppercase tracking-widest pl-2">Response Inspector</span>
                        {response && !loading && (
                            <div className="flex items-center gap-3">
                                <span className="text-[9px] text-cyber-textGray font-mono">LATENCY: <span className="text-white">{response.time}</span></span>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest border ${response.status < 400 ? 'bg-emerald-900/30 text-emerald-400 border-emerald-900' : 'bg-red-900/30 text-red-500 border-red-900'}`}>{response.status} OK</span>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4 custom-scrollbar relative z-10">
                        {!response && !loading && (
                            <div className="flex-1 border border-cyber-border/30 border-dashed rounded-lg flex flex-col items-center justify-center text-cyber-textGray/40 italic font-mono mt-4">
                                <ArrowRight className="w-8 h-8 mb-4 opacity-20" />
                                <span>Awaiting transmission...</span>
                            </div>
                        )}

                        {loading && (
                            <div className="flex-1 border border-emerald-900/30 bg-emerald-900/5 rounded-lg flex flex-col items-center justify-center text-emerald-500/80 font-mono mt-4">
                                <Activity className="w-8 h-8 mb-4 animate-pulse opacity-50" />
                                <span className="uppercase tracking-widest text-[10px] animate-pulse">Establishing socket...</span>
                            </div>
                        )}

                        {response && !loading && (
                            <>
                                <div className="flex flex-col space-y-1.5 h-48 shrink-0">
                                    <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Response Headers</label>
                                    <div className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-blue-400 p-4 rounded text-[11px] font-mono overflow-auto leading-relaxed shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)]">
                                        <pre>{response.headers}</pre>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col space-y-1.5 min-h-[250px]">
                                    <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Response Body [JSON]</label>
                                    <div className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-emerald-300 p-4 rounded text-[11px] font-mono overflow-auto leading-relaxed shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)]">
                                        <pre>{response.body}</pre>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};
