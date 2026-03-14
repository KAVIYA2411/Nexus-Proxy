import React, { useState, useEffect, useRef } from 'react';
import { Play, ShieldAlert, Cpu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store/store';
import { setIntruderDraft } from '../store/slices/proxySlice';

export const Intruder: React.FC = () => {
    const dispatch = useDispatch();
    const intruderDraft = useSelector((state: RootState) => state.proxy.intruderDraft);

    const [requestMethod, setRequestMethod] = useState('GET');
    const [requestUrl, setRequestUrl] = useState('https://api.example.com/v1/users?id=§1§');
    const [requestHeaders, setRequestHeaders] = useState('Host: api.example.com\nUser-Agent: NexusProxy/1.0\nAccept: application/json');
    const [requestBody, setRequestBody] = useState('');
    const [wordlist, setWordlist] = useState('admin\nroot\nguest\n1234');

    const [attackResults, setAttackResults] = useState<any[]>([]);
    const [isRunning, setIsRunning] = useState(false);

    const ws = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (intruderDraft) {
            setRequestMethod(intruderDraft.method);
            setRequestUrl(intruderDraft.url);

            let hdrs = '';
            Object.entries(intruderDraft.headers || {}).forEach(([k, v]) => {
                hdrs += `${k}: ${v}\n`;
            });
            setRequestHeaders(hdrs.trim());
            setRequestBody(typeof intruderDraft.body === 'string' ? intruderDraft.body : JSON.stringify(intruderDraft.body, null, 2));

            dispatch(setIntruderDraft(null));
        }
    }, [intruderDraft, dispatch]);

    useEffect(() => {
        let wsInstance: WebSocket | null = null;

        // Defer connection to prevent React StrictMode from instantly closing it
        // which triggers a red Native Chrome warning in the console.
        const connectTimeout = setTimeout(() => {
            wsInstance = new WebSocket('ws://localhost:3000');
            ws.current = wsInstance;

            wsInstance.onmessage = (event) => {
                try {
                    const { type, payload } = JSON.parse(event.data);
                    if (type === 'intruder_result') {
                        setAttackResults(prev => [...prev, payload]);
                    }
                } catch (e) {
                    console.error(e);
                }
            };
        }, 300);

        return () => {
            clearTimeout(connectTimeout);
            if (wsInstance) {
                if (wsInstance.readyState === WebSocket.OPEN) {
                    wsInstance.close();
                } else if (wsInstance.readyState === WebSocket.CONNECTING) {
                    // Hijack connection lifecycle to prevent Chromium red warning
                    wsInstance.onopen = () => wsInstance?.close();
                }
            }
        };
    }, []);

    const startAttack = async () => {
        setIsRunning(true);
        setAttackResults([]);

        const headersObj: any = {};
        requestHeaders.split('\n').forEach(line => {
            const idx = line.indexOf(':');
            if (idx > -1) {
                headersObj[line.substring(0, idx).trim()] = line.substring(idx + 1).trim();
            }
        });

        const payloads = wordlist.split('\n').map(p => p.trim()).filter(p => p !== '');

        try {
            await fetch('http://localhost:3000/api/intruder/attack', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    baseRequest: {
                        method: requestMethod,
                        url: requestUrl,
                        headers: headersObj,
                        body: requestBody
                    },
                    payloads: payloads,
                    positionMarker: '§1§'
                })
            });
        } catch (e) {
            console.error('Attack failed to start', e);
        }

        // We let the UI finish visually independently (in a real app we'd track completion via WebSocket)
        setTimeout(() => setIsRunning(false), payloads.length * 100 + 1000);
    };

    return (
        <div className="flex flex-col flex-1 h-full overflow-hidden bg-cyber-black text-cyber-textWhite">

            {/* Enterprise Telemetry Header */}
            <div className="h-12 border-b border-cyber-border/50 bg-gradient-to-r from-cyber-dark to-cyber-black flex items-center justify-between px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)] z-20">
                <div className="flex items-center gap-4">
                    <h2 className="text-sm font-black text-white tracking-[0.2em] uppercase flex items-center">
                        <Cpu className="w-5 h-5 mr-3 text-cyber-neonPink animate-pulse" /> Advanced Fuzzer Array
                    </h2>
                    <div className="h-4 w-px bg-cyber-border/50"></div>
                    <span className="text-[10px] text-cyber-neonPink font-mono border border-cyber-neonPink/20 bg-cyber-neonPink/5 px-2 py-0.5 rounded uppercase tracking-widest hidden sm:flex">
                        Parallel Attack Threads: 10
                    </span>
                </div>

                <button
                    onClick={startAttack}
                    disabled={isRunning}
                    className={`h-8 px-6 text-[10px] font-black tracking-widest uppercase rounded shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center ${isRunning ? 'bg-cyber-neonPink text-black hover:bg-red-500 border-none animate-pulse' : 'bg-transparent text-cyber-neonPink border border-cyber-neonPink hover:bg-cyber-neonPink hover:text-black'}`}
                >
                    {isRunning ? 'Deploying Payloads...' : <><Play className="w-3.5 h-3.5 mr-2" /> Initiate Attack Array</>}
                </button>
            </div>

            <div className="flex-1 flex overflow-hidden">

                {/* Left Panel: Attack Blueprint */}
                <div className="w-[35%] flex flex-col border-r border-cyber-border bg-[#050508] relative min-w-[350px]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-pink-900/5 via-transparent to-transparent pointer-events-none"></div>

                    <div className="bg-cyber-dark/80 backdrop-blur-md px-4 py-2 border-b border-cyber-border flex items-center shrink-0 z-10 shadow-sm">
                        <span className="text-[10px] font-bold text-cyber-textGray uppercase tracking-widest pl-2">Attack Vector Blueprint</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4 custom-scrollbar relative z-10">
                        <div className="flex space-x-2 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] bg-cyber-black rounded p-1 border border-cyber-border/50">
                            <select
                                value={requestMethod}
                                onChange={e => setRequestMethod(e.target.value)}
                                className="bg-cyber-dark border-none text-cyber-neonCyan p-2 rounded-sm font-mono text-[11px] font-bold focus:ring-1 focus:ring-cyber-neonCyan outline-none uppercase cursor-pointer"
                            >
                                {['GET', 'POST', 'PUT', 'DELETE'].map(m => <option key={m}>{m}</option>)}
                            </select>
                            <Input
                                value={requestUrl}
                                onChange={e => setRequestUrl(e.target.value)}
                                placeholder="Target URL ... use §1§ marker for injection"
                                className="flex-1 bg-transparent border-none text-white/90 p-2 font-mono text-[11px] focus:ring-0 outline-none placeholder:text-cyber-textGray/50 h-auto"
                            />
                        </div>

                        <div className="flex flex-col space-y-1.5 h-28 shrink-0">
                            <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Raw Headers</label>
                            <textarea
                                value={requestHeaders}
                                onChange={e => setRequestHeaders(e.target.value)}
                                className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-cyber-textWhite p-3 rounded text-[11px] font-mono resize-none focus:border-cyber-neonCyan/50 outline-none shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)]"
                                placeholder="HEADERS"
                            />
                        </div>

                        <div className="flex flex-col space-y-1.5 h-32 shrink-0">
                            <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1 hover:text-cyber-neonCyan transition-colors cursor-help" title="Use the §1§ syntax to indicate where payload strings should be injected.">
                                Injection Template <span className="text-cyber-neonCyan">[Use §1§]</span>
                            </label>
                            <textarea
                                value={requestBody}
                                onChange={e => setRequestBody(e.target.value)}
                                className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-cyber-neonPink p-3 rounded text-[11px] font-mono resize-none focus:border-cyber-neonPink/50 outline-none shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)]"
                                placeholder={`{\n  "username": "admin",\n  "password": "§1§"\n}`}
                            />
                        </div>

                        <div className="flex-1 flex flex-col space-y-1.5 min-h-[150px]">
                            <label className="text-cyber-textGray text-[9px] font-bold uppercase tracking-widest pl-1">Payload Dictionary</label>
                            <textarea
                                value={wordlist}
                                onChange={e => setWordlist(e.target.value)}
                                className="flex-1 bg-cyber-black/80 border border-cyber-border/40 text-emerald-400 p-3 rounded text-[11px] font-mono resize-none focus:border-emerald-400/50 outline-none shadow-[inset_0_2px_15px_rgba(0,0,0,0.6)]"
                                placeholder="Enter one payload per line..."
                            />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Active Results */}
                <div className="flex-1 flex flex-col bg-[#08080c] relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-900/5 via-transparent to-transparent pointer-events-none"></div>

                    <div className="bg-cyber-dark/80 backdrop-blur-md px-6 py-2 border-b border-cyber-border flex items-center justify-between shrink-0 z-10 shadow-sm">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="w-3.5 h-3.5 text-yellow-500" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-cyber-textGray">Telemetry Matrix</span>
                        </div>
                        <span className="text-cyber-textGray text-[9px] font-mono font-bold tracking-widest uppercase">
                            Payloads Executed: <span className="text-cyber-neonCyan">{attackResults.length}</span>
                        </span>
                    </div>

                    <div className="flex-1 overflow-auto z-10">
                        <Table className="text-[11px] font-mono whitespace-nowrap border-collapse table-fixed w-full">
                            <TableHeader className="bg-cyber-dark/80 backdrop-blur-md sticky top-0 z-20 border-b border-cyber-border shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
                                <TableRow className="hover:bg-transparent border-cyber-border">
                                    <TableHead className="w-[60px] font-mono text-cyber-textGray/70 pl-6 uppercase tracking-wider text-[9px] font-bold">Req#</TableHead>
                                    <TableHead className="font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Injected Payload</TableHead>
                                    <TableHead className="w-[100px] font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Code</TableHead>
                                    <TableHead className="w-[120px] font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Length</TableHead>
                                    <TableHead className="w-[120px] font-mono text-cyber-textGray/70 text-right pr-6 uppercase tracking-wider text-[9px] font-bold">RTT</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {attackResults.map((res, i) => (
                                    <TableRow key={i} className="border-b border-cyber-border/40 hover:bg-cyber-border/30 even:bg-cyber-dark/30 transition-colors cursor-pointer group">
                                        <TableCell className="py-2.5 font-bold pl-6 text-cyber-textGray group-hover:text-white">{res.id}</TableCell>
                                        <TableCell className="py-2.5 text-white/90 truncate pr-4 text-[10px]" title={res.payload}>
                                            <span className="bg-cyber-black border border-cyber-border/50 px-2 py-0.5 rounded shadow-[inset_0_0_8px_rgba(0,0,0,0.8)]">{res.payload}</span>
                                        </TableCell>
                                        <TableCell className={`py-2.5 font-black text-[10px] tracking-widest ${res.statusCode >= 200 && res.statusCode < 300 ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]' : res.statusCode >= 400 ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'text-orange-400'}`}>
                                            {res.statusCode || 'ERR'}
                                        </TableCell>
                                        <TableCell className="py-2.5 text-cyber-textGray text-[10px]">{res.responseLength} <span className="opacity-50 text-[8px]">B</span></TableCell>
                                        <TableCell className="py-2.5 text-right pr-6 text-cyber-neonCyan text-[10px]">{res.latency} <span className="opacity-50 text-[8px]">MS</span></TableCell>
                                    </TableRow>
                                ))}
                                {attackResults.length === 0 && !isRunning && (
                                    <TableRow className="hover:bg-transparent border-cyber-border">
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center text-cyber-textGray/40 italic font-mono space-y-4 pt-10">
                                                <Cpu className="w-12 h-12 opacity-20" />
                                                <span>Awaiting attack parameters configuration...</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    );
};
