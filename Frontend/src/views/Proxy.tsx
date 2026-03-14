import React, { useState, useEffect } from 'react';
import { Filter, Play, Square, Trash2, ArrowRight, Activity, ShieldAlert, Cpu, Globe, Crosshair, Copy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DiffViewer } from '../components/DiffViewer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store/store';
import {
    setActiveRequest,
    clearRequests,
    removeRequest,
    addRequest,
    updateRequestResponse,
    setIntercepting as setReduxIntercepting,
    setRepeaterDraft,
    setIntruderDraft
} from '../store/slices/proxySlice';
import { API_BASE } from '../utils/api';

export const Proxy: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const requests = useSelector((state: RootState) => state.proxy.requests);
    const selectedReq = useSelector((state: RootState) => state.proxy.activeRequest);
    const isIntercepting = useSelector((state: RootState) => state.proxy.isIntercepting);

    // Filter state can remain local since it's just a view toggle
    const [filterQuery, setFilterQuery] = useState('');
    const [isFilterActive, setIsFilterActive] = useState(false);

    // Request Editing State
    const [activeTab, setActiveTab] = useState<'request' | 'response' | 'diff'>('request');
    const [editedRequestStr, setEditedRequestStr] = useState<string>('');
    const [originalRequestStr, setOriginalRequestStr] = useState<string>('');

    // Removed local WebSocket since it's now handled by useProxyWebSocket Redux hook

    // Format request to string for editing
    const formatReqToString = (req: any) => {
        if (!req) return '';
        const lines = [`${req.method} ${new URL(req.url).pathname} HTTP/1.1`];
        Object.entries(req.headers).forEach(([k, v]) => {
            lines.push(`${k}: ${v}`);
        });
        lines.push('');
        if (req.body) lines.push(req.body);
        return lines.join('\n');
    };

    // When a request is selected, prepare the editor
    useEffect(() => {
        if (selectedReq) {
            const str = formatReqToString(selectedReq);
            setOriginalRequestStr(str);
            setEditedRequestStr(str);
            setActiveTab('request');
        }
    }, [selectedReq]);

    const toggleIntercept = async () => {
        const newState = !isIntercepting;
        dispatch(setReduxIntercepting(newState));
        try {
            await fetch(`${API_BASE}/api/proxy/intercept`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ enabled: newState })
            });
        } catch (err) {
            console.error(err);
        }
    };

    const releaseRequest = async (id: string, action: 'forward' | 'drop') => {
        try {
            let modifiedRequest = null;

            if (action === 'forward' && editedRequestStr !== originalRequestStr && selectedReq) {
                // Parse edited string back into request object format
                const lines = editedRequestStr.split('\n');
                const [methodPathLine, ...rest] = lines;
                const [method, path] = methodPathLine.split(' ');

                const headers: Record<string, string> = {};
                let body = '';
                let isBody = false;

                rest.forEach(line => {
                    if (!isBody && line.trim() === '') {
                        isBody = true;
                        return;
                    }
                    if (isBody) {
                        body += line + '\n';
                    } else {
                        const colonIdx = line.indexOf(':');
                        if (colonIdx > -1) {
                            headers[line.substring(0, colonIdx).trim()] = line.substring(colonIdx + 1).trim();
                        }
                    }
                });

                const url = new URL(selectedReq.url);
                modifiedRequest = {
                    method: method || selectedReq.method,
                    url: `${url.origin}${path || url.pathname}`,
                    headers,
                    body: body.trim()
                };
            }

            if (String(id).startsWith('demo-')) {
                // Instantly process fake response locally without hitting backend API
                if (action === 'forward') {
                    setTimeout(() => {
                        dispatch(updateRequestResponse({
                            id,
                            response: {
                                statusCode: [200, 201, 200, 403, 404, 500][Math.floor(Math.random() * 6)],
                                statusMessage: 'OK',
                                headers: { 'Content-Type': 'application/json', 'Server': 'nginx/1.22' },
                                body: '{"status": "success", "message": "This is a simulated backend response payload."}'
                            }
                        }));
                    }, 400);
                }
            } else {
                await fetch(`${API_BASE}/api/proxy/release`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ requestId: id, action, modifiedRequest })
                });
            }

            // Mark as forwarded in UI - Redux request response will be updated soon, but handle optimistically:
            if (selectedReq?.id === id) {
                // If dropping, we remove the request from the list entirely
                if (action === 'drop') {
                    dispatch(removeRequest(id));
                    dispatch(setActiveRequest(null));
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    const simulateTraffic = () => {
        const methods = ['GET', 'POST', 'PUT'];
        const domains = ['https://api.github.com/user/emails', 'http://example.com/api/v1/login', 'https://aws.amazon.com/status', 'https://banking.local/api/transfer'];

        const randomMethod = methods[Math.floor(Math.random() * methods.length)];
        const randomUrl = domains[Math.floor(Math.random() * domains.length)];
        const reqId = 'demo-' + Math.random().toString(36).substring(2, 9);

        const mockReq = {
            id: reqId,
            method: randomMethod,
            url: randomUrl,
            headers: {
                'Host': new URL(randomUrl).hostname,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Demo Browser/1.0',
                'Accept': 'application/json',
                'Authorization': 'Bearer test_token_123'
            },
            body: randomMethod === 'POST' || randomMethod === 'PUT' ? '{"amount": 1000, "account": "0041"}' : '',
            timestamp: Date.now()
        };

        dispatch(addRequest(mockReq));

        if (!isIntercepting) {
            setTimeout(() => {
                dispatch(updateRequestResponse({
                    id: reqId,
                    response: {
                        statusCode: [200, 201, 200, 403, 404, 500][Math.floor(Math.random() * 6)],
                        statusMessage: 'OK',
                        headers: { 'Content-Type': 'application/json', 'Server': 'nginx/1.22' },
                        body: '{"status": "success", "message": "This is a simulated backend response payload."}'
                    }
                }));
            }, 800);
        }
    };

    return (
        <div className="flex flex-col flex-1 h-full overflow-hidden bg-cyber-black text-cyber-textWhite">

            {/* Enterprise Telemetry Header */}
            <div className="h-12 border-b border-cyber-border/50 bg-gradient-to-r from-cyber-dark to-cyber-black flex items-center justify-between px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)] z-20">
                <div className="flex items-center gap-4">
                    <h2 className="text-sm font-black text-white tracking-[0.2em] uppercase flex items-center">
                        <Activity className="w-5 h-5 mr-3 text-cyber-neonCyan animate-pulse" /> Live HTTP/S Interceptor
                    </h2>
                    <div className="h-4 w-px bg-cyber-border/50"></div>
                    <span className="text-[10px] text-cyber-neonCyan font-mono border border-cyber-neonCyan/20 bg-cyber-neonCyan/5 px-2 py-0.5 rounded uppercase tracking-widest hidden sm:flex">
                        Kernel Hook: active
                    </span>
                    <a href={`${API_BASE}/api/proxy/certificate`} className="text-[10px] text-purple-400 font-mono border border-purple-400/20 bg-purple-400/5 px-2 py-0.5 rounded uppercase tracking-widest hidden md:flex items-center hover:bg-purple-400 hover:text-black transition-colors shadow-[0_0_10px_rgba(192,132,252,0.2)]" title="Download Nexus Root CA for Browser Installation">
                        <ShieldAlert className="w-3 h-3 mr-2" /> Download Root CA
                    </a>
                </div>

                <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest font-bold text-cyber-textGray font-mono">
                    <div className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-blue-400" /> RAM: 142MB</div>
                    <div className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-emerald-400" /> Threads: 12</div>
                </div>
            </div>

            {/* Tactical Operations Toolbar */}
            <div className="h-14 border-b border-cyber-border flex items-center justify-between px-4 bg-cyber-panel shrink-0 z-10">

                {/* Left Controls: Intercept & Filter */}
                <div className="flex items-center space-x-3">
                    <Button
                        variant={isIntercepting ? "destructive" : "outline"}
                        onClick={toggleIntercept}
                        className={`h-9 px-6 text-[11px] font-black tracking-widest uppercase rounded shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300 ${isIntercepting ? 'bg-cyber-neonPink text-black hover:bg-red-500 border-none animate-pulse' : 'bg-transparent text-cyber-neonCyan border-cyber-neonCyan hover:bg-cyber-neonCyan hover:text-black'}`}
                    >
                        {isIntercepting ? <><Square className="w-4 h-4 mr-2" /> Global Intercept Is ON</> : <><Play className="w-4 h-4 mr-2" /> Enable Intercept</>}
                    </Button>

                    <div className="h-6 w-px bg-cyber-border mx-2"></div>

                    <div className="relative flex items-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] rounded bg-cyber-black">
                        <Filter className="w-4 h-4 absolute left-3 text-cyber-textGray" />
                        <Input
                            type="text"
                            placeholder="regex filter payload stream..."
                            value={filterQuery}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                setFilterQuery(e.target.value);
                                setIsFilterActive(e.target.value.length > 0);
                            }}
                            className={`h-9 pl-10 pr-4 py-1 text-[11px] font-mono w-[300px] rounded border-none bg-transparent transition-colors focus:ring-1 focus:ring-cyber-neonCyan outline-none ${isFilterActive ? 'text-white' : 'text-cyber-textGray'}`}
                        />
                    </div>
                </div>

                {/* Right Controls */}
                <div className="flex items-center space-x-3">
                    {/* Sending to modules (Always visible when req selected) */}
                    {selectedReq && (
                        <div className="flex space-x-2 mr-2">
                            <Button variant="outline" size="sm" onClick={() => {
                                dispatch(setRepeaterDraft(selectedReq));
                                navigate('/repeater');
                            }} className="h-7 px-4 text-[10px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-400 border-purple-500/30 hover:bg-purple-500 hover:text-black rounded-sm shadow-[0_0_10px_rgba(168,85,247,0.1)]">
                                <Copy className="w-3.5 h-3.5 mr-2" /> To Repeater
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => {
                                dispatch(setIntruderDraft(selectedReq));
                                navigate('/intruder');
                            }} className="h-7 px-4 text-[10px] font-black uppercase tracking-widest bg-cyan-500/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500 hover:text-black rounded-sm shadow-[0_0_10px_rgba(6,182,212,0.1)]">
                                <Crosshair className="w-3.5 h-3.5 mr-2" /> To Intruder
                            </Button>
                        </div>
                    )}
                    {/* Action Block waiting for intercept */}
                    {isIntercepting && selectedReq && !selectedReq.response && (
                        <div className="flex space-x-2 mr-4 bg-orange-900/20 p-1.5 rounded-sm border border-orange-500/30 animate-in slide-in-from-top-2">
                            <Button variant="outline" size="sm" onClick={() => releaseRequest(selectedReq.id, 'forward')} className="h-7 px-4 text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500 hover:text-black rounded-sm shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                                <ArrowRight className="w-3.5 h-3.5 mr-2" /> Forward Request
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => releaseRequest(selectedReq.id, 'drop')} className="h-7 px-4 text-[10px] font-black uppercase tracking-widest bg-red-500/20 text-red-500 border-red-500/50 hover:bg-red-500 hover:text-black rounded-sm shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                                <Trash2 className="w-3.5 h-3.5 mr-2" /> Drop Packet
                            </Button>
                        </div>
                    )}

                    <Button
                        variant="outline"
                        className="h-9 px-4 text-[10px] font-bold text-orange-400 border-orange-500/50 bg-orange-500/10 hover:bg-orange-500 hover:text-black uppercase tracking-widest rounded transition-all shadow-[0_0_10px_rgba(249,115,22,0.1)]"
                        onClick={simulateTraffic}
                    >
                        <Activity className="w-4 h-4 mr-2" /> Inject Demo Traffic
                    </Button>
                    <div className="h-6 w-px bg-cyber-border mx-2"></div>
                    <Button
                        variant="ghost"
                        className="h-9 text-[10px] font-bold text-cyber-textGray hover:text-cyber-neonPink hover:bg-cyber-neonPink/10 uppercase tracking-widest rounded"
                        onClick={() => {
                            dispatch(clearRequests());
                            dispatch(setActiveRequest(null));
                        }}
                    >
                        <Trash2 className="w-4 h-4 mr-2" /> Purge Memory
                    </Button>
                </div>
            </div>

            {/* Traffic Table & Inspector Split */}
            <div className="flex-1 flex overflow-hidden">
                {/* Table View */}
                <div className={`${selectedReq ? 'w-1/2 border-r border-cyber-border' : 'w-full'} flex flex-col bg-[#08080c] transition-all duration-300 relative`}>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointer-events-none"></div>
                    <div className="flex-1 overflow-auto z-10">
                        <Table className="text-[11px] font-mono whitespace-nowrap table-fixed w-full">
                            <TableHeader className="bg-cyber-dark/80 backdrop-blur-md sticky top-0 z-20 shadow-[0_4px_10px_rgba(0,0,0,0.5)] border-b border-cyber-border">
                                <TableRow className="hover:bg-transparent border-cyber-border">
                                    <TableHead className="w-[50px] font-mono text-cyber-textGray/70 pl-6 uppercase tracking-wider text-[9px] font-bold">Req#</TableHead>
                                    <TableHead className="w-[80px] font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Method</TableHead>
                                    <TableHead className="w-[180px] font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Target Host</TableHead>
                                    <TableHead className="font-mono text-cyber-textGray/70 uppercase tracking-wider text-[9px] font-bold">Endpoint Path</TableHead>
                                    <TableHead className="w-[100px] font-mono text-cyber-textGray/70 text-right pr-6 uppercase tracking-wider text-[9px] font-bold">Result</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests
                                    .filter(req => filterQuery === '' || req.url.toLowerCase().includes(filterQuery.toLowerCase()))
                                    .map((req) => (
                                        <TableRow
                                            key={req.id}
                                            onClick={() => dispatch(setActiveRequest(req))}
                                            className={`cursor-pointer transition-colors group border-b border-cyber-border/40 ${selectedReq?.id === req.id ? 'bg-cyber-neonCyan/10 border-l-[3px] border-l-cyber-neonCyan hover:bg-cyber-neonCyan/20' : 'hover:bg-cyber-border/20 even:bg-cyber-dark/30 border-l-[3px] border-l-transparent'}`}
                                        >
                                            <TableCell className="py-2.5 font-bold pl-6 text-cyber-textGray group-hover:text-white transition-colors">{req.id}</TableCell>
                                            <TableCell className="py-2.5 font-bold">
                                                <span className={`px-2 py-0.5 rounded text-[9px] tracking-widest uppercase border ${req.method === 'GET' ? 'bg-blue-900/30 text-blue-400 border-blue-900' : req.method === 'POST' ? 'bg-green-900/30 text-green-400 border-green-900' : req.method === 'PUT' ? 'bg-orange-900/30 text-orange-400 border-orange-900' : 'bg-red-900/30 text-red-400 border-red-900'}`}>
                                                    {req.method}
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-2.5 truncate text-white/90 pr-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]" title={new URL(req.url).hostname}>{new URL(req.url).hostname}</TableCell>
                                            <TableCell className="py-2.5 truncate text-cyber-textGray group-hover:text-white/80 transition-colors pr-4" title={new URL(req.url).pathname}>{new URL(req.url).pathname}</TableCell>
                                            <TableCell className={`py-2.5 font-black text-right pr-6 tracking-widest ${req.response ? (req.response.statusCode < 300 ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]' : req.response.statusCode < 400 ? 'text-purple-400' : req.response.statusCode < 500 ? 'text-orange-400' : 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]') : (isIntercepting ? 'text-cyber-neonCyan animate-pulse' : 'text-cyber-textGray')}`}>
                                                {req.response ? req.response.statusCode : (isIntercepting ? 'PAUSED' : 'PENDING')}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                {requests.length > 0 && requests.filter(req => req.url.toLowerCase().includes(filterQuery.toLowerCase())).length === 0 && (
                                    <TableRow className="hover:bg-transparent border-cyber-border">
                                        <TableCell colSpan={5} className="py-12 text-center text-cyber-textGray italic">
                                            No request URLs match the current filter `{filterQuery}`.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {requests.length === 0 && (
                                    <TableRow className="hover:bg-transparent border-cyber-border">
                                        <TableCell colSpan={5} className="h-96 text-center whitespace-normal">
                                            <div className="flex flex-col items-center justify-center space-y-4 max-w-2xl mx-auto border border-cyber-border bg-cyber-dark/50 p-8 rounded-xl font-sans">
                                                <div className="p-4 rounded-full bg-cyber-black border border-cyber-border mb-2 shadow-[0_0_15px_rgba(0,240,255,0.1)]">
                                                    <ShieldAlert className="w-10 h-10 text-cyber-neonCyan" />
                                                </div>
                                                <h3 className="text-xl font-bold text-white uppercase tracking-wider">Awaiting Network Traffic</h3>
                                                <p className="text-cyber-textGray text-sm pb-4 text-balance">
                                                    The Proxy module is the core of this tool. It intercepts HTTP/HTTPS traffic between your browser and the internet, allowing you to pause, inspect, and modify requests (like headers or payloads) before they reach the target server.
                                                </p>

                                                <div className="bg-cyber-black border border-cyber-border rounded-lg p-6 text-left space-y-4 w-full text-sm">
                                                    <div className="space-y-4 text-cyber-textGray pt-2">
                                                        <div>
                                                            <strong className="text-cyber-textWhite block mb-1">1. Generate Local Traffic</strong>
                                                            The table above is empty because you haven't captured any requests yet. Once you connect your browser, traffic will securely stream into this view.
                                                        </div>
                                                        <hr className="border-cyber-border" />
                                                        <div>
                                                            <strong className="text-cyber-textWhite block mb-1">2. Configure your System Proxy</strong>
                                                            Set your operating system or browser (e.g., Firefox) to route HTTP/HTTPS traffic through:
                                                            <code className="bg-cyber-dark border border-cyber-border px-2 py-1 rounded text-cyber-neonCyan ml-2 tracking-widest font-mono">127.0.0.1:8080</code>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* Request/Response Inspector */}
                {selectedReq && (
                    <div className="w-1/2 flex flex-col bg-cyber-panel z-10 border-l border-cyber-border">
                        <Tabs defaultValue="request" value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)} className="w-full flex-1 flex flex-col">
                            <div className="border-b border-cyber-border bg-cyber-dark px-2">
                                <TabsList className="bg-transparent h-10 w-full justify-start p-0 rounded-none">
                                    <TabsTrigger value="request" className="text-[11px] uppercase tracking-wider data-[state=active]:bg-cyber-panel data-[state=active]:text-cyber-neonCyan h-full rounded-none border-b-2 border-transparent data-[state=active]:border-cyber-neonCyan px-4 data-[state=active]:shadow-none">
                                        Request {isIntercepting && !selectedReq.response && <span className="text-orange-400 ml-1">(Edit)</span>}
                                    </TabsTrigger>
                                    <TabsTrigger value="response" className="text-[11px] uppercase tracking-wider data-[state=active]:bg-cyber-panel data-[state=active]:text-cyber-neonCyan h-full rounded-none border-b-2 border-transparent data-[state=active]:border-cyber-neonCyan px-4 data-[state=active]:shadow-none">
                                        Response
                                    </TabsTrigger>
                                    {isIntercepting && !selectedReq.response && editedRequestStr !== originalRequestStr && (
                                        <TabsTrigger value="diff" className="text-[11px] uppercase tracking-wider data-[state=active]:bg-cyber-panel data-[state=active]:text-orange-400 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-orange-400 px-4 data-[state=active]:shadow-none">
                                            View Diff
                                        </TabsTrigger>
                                    )}
                                </TabsList>
                            </div>

                            <div className="flex-1 overflow-hidden flex flex-col relative bg-cyber-black">
                                <TabsContent value="request" className="m-0 h-full w-full data-[state=inactive]:hidden font-mono text-[11px]">
                                    {isIntercepting && !selectedReq.response ? (
                                        <textarea
                                            className="w-full h-full bg-cyber-black p-3 text-cyber-textWhite resize-none focus:outline-none focus:ring-1 focus:ring-inset focus:ring-cyber-border/50 transition-colors"
                                            value={editedRequestStr}
                                            onChange={(e) => setEditedRequestStr(e.target.value)}
                                            spellCheck={false}
                                        />
                                    ) : (
                                        <pre className="w-full h-full bg-cyber-black p-3 text-cyber-textWhite overflow-auto">
                                            {originalRequestStr}
                                        </pre>
                                    )}
                                </TabsContent>

                                <TabsContent value="diff" className="m-0 h-full w-full data-[state=inactive]:hidden">
                                    <DiffViewer original={originalRequestStr} modified={editedRequestStr} />
                                </TabsContent>

                                <TabsContent value="response" className="m-0 h-full w-full data-[state=inactive]:hidden font-mono text-[11px]">
                                    <div className="w-full h-full bg-cyber-black p-3 text-cyber-textWhite overflow-auto whitespace-pre-wrap">
                                        {selectedReq.response ? (
                                            <>
                                                <div className="text-cyber-neonGreen mb-3 font-bold">HTTP/1.1 {selectedReq.response.statusCode}</div>
                                                <div className="text-cyber-neonCyan mb-3">
                                                    {Object.entries(selectedReq.response.headers || {}).map(([k, v]: any) => `${k}: ${v}`).join('\n')}
                                                </div>
                                                <div className="opacity-90">{selectedReq.response.body}</div>
                                            </>
                                        ) : (
                                            <div className="text-cyber-textGray italic mt-10 text-center">Awaiting response from server...</div>
                                        )}
                                    </div>
                                </TabsContent>
                            </div>
                        </Tabs>
                    </div>
                )}
            </div>
        </div>
    );
};
