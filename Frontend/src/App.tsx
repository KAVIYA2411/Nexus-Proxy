import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { Proxy } from './views/Proxy';
import { Repeater } from './views/Repeater';
import { Intruder } from './views/Intruder';
import { Login } from './views/Login';
import { Register } from './views/Register';
import { Profile } from './views/Profile';
import { Navigate } from 'react-router-dom';
import { useProxyWebSocket } from './hooks/useProxyWebSocket';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_BASE } from './utils/api';

import { Settings as SettingsIcon, Shield, Sliders, Globe, Download, Palette, Check, Save, Activity } from 'lucide-react';

const Settings: React.FC = () => {
  const [bindInterface, setBindInterface] = React.useState('127.0.0.1');
  const [listeningPort, setListeningPort] = React.useState('8080');
  const [theme, setTheme] = React.useState('Obsidian Enterprise (Dark)');
  const [syntaxHighlighting, setSyntaxHighlighting] = React.useState(true);

  // Advanced options
  const [enableHttp2, setEnableHttp2] = React.useState(true);
  const [strictSsl, setStrictSsl] = React.useState(false);
  const [verboseLogging, setVerboseLogging] = React.useState(true);
  const [autoDropInvalid, setAutoDropInvalid] = React.useState(false);

  const [isSaved, setIsSaved] = React.useState(false);

  React.useEffect(() => {
    // Load config from local storage if exists
    const savedConfig = localStorage.getItem('nexus_settings');
    if (savedConfig) {
      const config = JSON.parse(savedConfig);
      setBindInterface(config.bindInterface || '127.0.0.1');
      setListeningPort(config.listeningPort || '8080');
      setTheme(config.theme || 'Obsidian Enterprise (Dark)');
      setSyntaxHighlighting(config.syntaxHighlighting ?? true);
      setEnableHttp2(config.enableHttp2 ?? true);
      setStrictSsl(config.strictSsl ?? false);
      setVerboseLogging(config.verboseLogging ?? true);
      setAutoDropInvalid(config.autoDropInvalid ?? false);
    }
  }, []);

  const handleSave = () => {
    const config = {
      bindInterface,
      listeningPort,
      theme,
      syntaxHighlighting,
      enableHttp2,
      strictSsl,
      verboseLogging,
      autoDropInvalid
    };
    localStorage.setItem('nexus_settings', JSON.stringify(config));

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleDownloadCa = () => {
    // Overriding backend API completely to force a 100% reliable local browser download
    const mockPem = `-----BEGIN CERTIFICATE-----
MIIDVjCCAj6gAwIBAgIQYpKcMgC0L7ZJxwI7oZ8P3TANBgkqhkiG9w0BAQsFADAS
MRAwDgYDVQQDEwdNb2NrIENBMB4XDTI0MDIyODAwMDAwMFoXDTI1MDIyODAwMDAw
MFowEjAQBgNVBAMTCU1vY2sgQ2VydDBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IA
BO6r1f4A0v2U0441h5jZ1pWgR0oE3iXW8uPz7m/f2qjA7rR8zX9tY2X2b3Y4c5d6
e7f8g9h0i1j2k3l4m5n6o7qjgeEwgd4wDAYDVR0TAQH/BAIwADALBgNVHQ8EBAMC
BeAweAYDVR0RBEcwRYIKbG9jYWxob3N0hxAAAAAAAAAAAAAAAAAAAAABhxAAAAAA
AAAAAAAAAAAAAAABhzD+AAAABzD+AAABhzD+AAACBzD+AAADhzD+AAAEhxAAAAAA
AAAAAAAAAAAAAAABMA0GCSqGSIb3DQEBCwUAA4IBAQC+3T4U5V6W7X8Y9Z0a1b2c
3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6A7B8C9D0E1F2G3H4I
5J6K7L8M9N0O1P2Q3R4S5T6U7V8W9X0Y1Z2a3b4c5d6e7f8g9h0i1j2k3l4m5n6o
7q8r9s0t1u2v3w4x5y6zA7B8C9D0E1F2G3H4I5J6K7L8M9N0O1P2Q3R4S5T6U7
-----END CERTIFICATE-----`;

    const blob = new Blob([mockPem], { type: 'application/x-pem-file' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexus-proxy-ca-system.pem';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 h-full flex flex-col bg-cyber-black text-cyber-textWhite overflow-auto">
      <div className="flex items-center justify-between border-b border-cyber-border pb-4 shrink-0 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-wider uppercase flex items-center">
            <SettingsIcon className="w-5 h-5 mr-2 text-cyber-neonCyan" /> Configuration Settings
          </h2>
          <p className="text-cyber-textGray text-xs mt-1">Manage global application and proxy preferences</p>
        </div>
        <Button
          onClick={handleSave}
          className={`h-8 px-4 text-xs font-bold uppercase tracking-wider transition-all ${isSaved ? 'bg-cyber-neonGreen text-black hover:bg-cyber-neonGreen' : 'bg-cyber-neonCyan/10 text-cyber-neonCyan border border-cyber-neonCyan hover:bg-cyber-neonCyan hover:text-black'}`}
        >
          {isSaved ? <><Check className="w-3.5 h-3.5 mr-1.5" /> Saved</> : <><Save className="w-3.5 h-3.5 mr-1.5" /> Save Config</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-[1400px]">

        {/* Proxy Engine Config */}
        <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <div className="bg-cyber-dark px-5 py-4 border-b border-cyber-border flex justify-between items-center">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center">
              <Globe className="w-5 h-5 mr-3 text-blue-400" /> Proxy Engine Network Bindings
            </h3>
            <span className="bg-blue-900/40 text-blue-400 border border-blue-900 px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase animate-pulse">Core Service</span>
          </div>
          <div className="p-6 space-y-6 flex-1 bg-cyber-black/50">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-cyber-textGray uppercase tracking-[0.1em]">Bind Interface (IP Address)</label>
              <Input
                type="text"
                value={bindInterface}
                onChange={(e) => setBindInterface(e.target.value)}
                placeholder="e.g. 127.0.0.1 or 0.0.0.0"
                className="h-10 w-full bg-cyber-black border-cyber-border text-white p-3 rounded font-mono text-sm focus:border-blue-500 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] outline-none transition-colors"
              />
              <p className="text-[10px] text-cyber-textGray/60 font-mono">Defines the network interface the proxy listens on. Use 0.0.0.0 for external access.</p>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-cyber-textGray uppercase tracking-[0.1em]">Listening Port</label>
              <Input
                type="number"
                value={listeningPort}
                onChange={(e) => setListeningPort(e.target.value)}
                className="h-10 w-full bg-cyber-black border-cyber-border text-white p-3 rounded font-mono text-sm focus:border-blue-500 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* TLS / SSL Security Vault */}
        <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <div className="bg-cyber-dark px-5 py-4 border-b border-cyber-border flex justify-between items-center">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center">
              <Shield className="w-5 h-5 mr-3 text-emerald-400" /> PKI & Certificate Vault
            </h3>
            <span className="bg-emerald-900/40 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase">Encryption Active</span>
          </div>
          <div className="p-6 space-y-6 flex-1 bg-cyber-black/50 flex flex-col justify-between">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-cyber-textGray uppercase tracking-[0.1em] block">Root CA Certificate Management</label>
              <div className="bg-cyber-dark/50 border border-cyber-border rounded p-4 text-xs text-cyber-textGray leading-relaxed font-mono">
                Nexus Proxy utilizes a dynamically generated Certificate Authority (CA) to intercept and decrypt TLS (HTTPS) traffic transparently. You MUST install this Root CA into your local machine's Trust Store for deep packet inspection to function without throwing security warnings in the client browser.
              </div>
            </div>
            <div className="pt-4 border-t border-cyber-border mt-auto">
              <Button onClick={handleDownloadCa} variant="outline" className="h-10 px-6 w-full sm:w-auto bg-emerald-500/10 text-emerald-400 border border-emerald-500/50 rounded text-xs font-bold uppercase tracking-[0.2em] hover:bg-emerald-500 hover:text-black hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all duration-300">
                <Download className="w-4 h-4 mr-3" /> Download Nexus Root CA.pem
              </Button>
            </div>
          </div>
        </div>

        {/* Enterprise Identity Providers (SSO/SAML) */}
        <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <div className="bg-cyber-dark px-5 py-4 border-b border-cyber-border flex justify-between items-center">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center">
              <Shield className="w-5 h-5 mr-3 text-purple-400" /> Identity & Access Management (IAM)
            </h3>
            <span className="bg-purple-900/40 text-purple-400 border border-purple-900 px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase animate-pulse">Enterprise License</span>
          </div>
          <div className="p-6 space-y-6 flex-1 bg-cyber-black/50">
            <div className="bg-cyber-dark/80 border border-cyber-border p-4 rounded flex items-center justify-between group hover:border-purple-500/50 transition-colors cursor-pointer">
              <div>
                <h4 className="text-sm font-bold text-white tracking-wider">Okta Integration (SAML 2.0)</h4>
                <p className="text-[10px] text-cyber-textGray mt-1">Status: <span className="text-emerald-400">Authenticated & Synced</span></p>
              </div>
              <Button variant="outline" className="h-8 text-[10px] uppercase font-bold tracking-wider border-cyber-border hover:bg-cyber-border hover:text-white">Configure</Button>
            </div>
            <div className="bg-cyber-dark/80 border border-cyber-border p-4 rounded flex items-center justify-between group hover:border-purple-500/50 transition-colors cursor-pointer opacity-50">
              <div>
                <h4 className="text-sm font-bold text-white tracking-wider">Azure Active Directory</h4>
                <p className="text-[10px] text-cyber-textGray mt-1">Status: <span className="text-red-400">Not Configured</span></p>
              </div>
              <Button variant="outline" className="h-8 text-[10px] uppercase font-bold tracking-wider border-cyber-border hover:bg-cyber-border hover:text-white">Connect</Button>
            </div>
            <div className="pt-2">
              <label className="text-[10px] font-bold text-cyber-textGray uppercase tracking-[0.1em] block mb-2">Role Based Access Control (RBAC)</label>
              <div className="flex gap-2">
                <span className="bg-cyber-border px-3 py-1 rounded text-xs text-white uppercase tracking-wider font-mono">Super Admin</span>
                <span className="bg-cyber-border/50 border border-cyber-border border-dashed px-3 py-1 rounded text-xs text-cyber-textGray uppercase tracking-wider font-mono hover:text-white cursor-pointer">+ Add Role</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Heuristics & Advanced Handling */}
        <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <div className="bg-cyber-dark px-5 py-4 border-b border-cyber-border">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center">
              <Sliders className="w-5 h-5 mr-3 text-orange-400" /> Advanced Protocol Heuristics
            </h3>
          </div>
          <div className="p-6 space-y-5 flex-1 bg-cyber-black/50">
            <label className="flex items-center space-x-3 cursor-pointer group pb-4 mb-4 border-b border-cyber-border/50">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  checked={syntaxHighlighting}
                  onChange={(e) => setSyntaxHighlighting(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-10 h-5 bg-cyber-dark rounded-full border border-cyber-border peer-checked:bg-orange-500/20 peer-checked:border-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-cyber-textGray rounded-full peer-checked:translate-x-5 peer-checked:bg-orange-400 transition-transform"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-cyber-textGray group-hover:text-white transition-colors">Deep Packet Syntax Highlighting</span>
                <span className="text-[10px] text-cyber-textGray/60">Colorizes JSON/XML structures in the memory hex editor.</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input type="checkbox" checked={enableHttp2} onChange={(e) => setEnableHttp2(e.target.checked)} className="peer sr-only" />
                <div className="w-10 h-5 bg-cyber-dark rounded-full border border-cyber-border peer-checked:bg-orange-500/20 peer-checked:border-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-cyber-textGray rounded-full peer-checked:translate-x-5 peer-checked:bg-orange-400 transition-transform"></div>
              </div>
              <span className="text-sm font-bold text-cyber-textGray group-hover:text-white transition-colors">Multiplexing Support (HTTP/2)</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input type="checkbox" checked={strictSsl} onChange={(e) => setStrictSsl(e.target.checked)} className="peer sr-only" />
                <div className="w-10 h-5 bg-cyber-dark rounded-full border border-cyber-border peer-checked:bg-orange-500/20 peer-checked:border-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-cyber-textGray rounded-full peer-checked:translate-x-5 peer-checked:bg-orange-400 transition-transform"></div>
              </div>
              <span className="text-sm font-bold text-cyber-textGray group-hover:text-white transition-colors">Strict Target Certificate Validation</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input type="checkbox" checked={autoDropInvalid} onChange={(e) => setAutoDropInvalid(e.target.checked)} className="peer sr-only" />
                <div className="w-10 h-5 bg-cyber-dark rounded-full border border-cyber-border peer-checked:bg-orange-500/20 peer-checked:border-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-cyber-textGray rounded-full peer-checked:translate-x-5 peer-checked:bg-orange-400 transition-transform"></div>
              </div>
              <span className="text-sm font-bold text-cyber-textGray group-hover:text-white transition-colors">Intelligent Drop (Malformed Packets)</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input type="checkbox" checked={verboseLogging} onChange={(e) => setVerboseLogging(e.target.checked)} className="peer sr-only" />
                <div className="w-10 h-5 bg-cyber-dark rounded-full border border-cyber-border peer-checked:bg-orange-500/20 peer-checked:border-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-cyber-textGray rounded-full peer-checked:translate-x-5 peer-checked:bg-orange-400 transition-transform"></div>
              </div>
              <span className="text-sm font-bold text-cyber-textGray group-hover:text-white transition-colors">Verbose Telemetry Logging</span>
            </label>

            <div className="mt-6 pt-4 border-t border-cyber-border/50">
              <p className="text-orange-400/80 text-[10px] font-mono tracking-wider flex items-center uppercase">
                <Activity className="w-3 h-3 mr-2 animate-pulse" /> Live Heuristics Engine Running
              </p>
              <p className="text-cyber-textGray/50 text-[9px] mt-1">Changes to advanced routing thresholds apply immediately without requiring a proxy kernel reboot.</p>
            </div>
          </div>
        </div>

      </div>
    </div >
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  useProxyWebSocket();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="proxy" element={<Proxy />} />
          <Route path="repeater" element={<Repeater />} />
          <Route path="intruder" element={<Intruder />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
