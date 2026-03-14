import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { startProxy, stopProxy, setInterceptEnabled } from './proxyHandler';
import intruderRouter from './intruder';
import path from 'path';

const app = express();

const ALLOWED_ORIGIN = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: ALLOWED_ORIGIN, credentials: true }));

app.use(express.json());
import { addClient } from './websocket';
import { interceptionEvents } from './events';

// Proxy Authentication requests to Java Backend
const JAVA_BACKEND = process.env.JAVA_BACKEND_URL || 'http://127.0.0.1:8080';

const proxyToJava = async (req: express.Request, res: express.Response, basePath: string) => {
  try {
    const url = `${JAVA_BACKEND}${basePath}${req.url}`;

    // Copy headers and sanitize
    const headers = { ...req.headers };
    delete headers['host'];
    delete headers['content-length'];
    delete headers['connection'];

    const options: RequestInit = {
      method: req.method,
      headers: headers as any
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      options.body = JSON.stringify(req.body);
    }
    const response = await fetch(url, options);
    const data = await response.text();
    res.status(response.status);

    // Prevent duplicate CORS headers
    response.headers.forEach((val, key) => {
      if (!key.toLowerCase().startsWith('access-control-')) {
        res.setHeader(key, val);
      }
    });

    res.send(data);
  } catch (err: any) {
    console.error(`API Gateway Error (${basePath}):`, err.message, err.cause);
    res.status(500).json({ success: false, message: 'Gateway Error: Backend unreachable' });
  }
};

app.use('/api/auth', (req, res) => proxyToJava(req, res, '/api/auth'));
app.use('/api/logs', (req, res) => proxyToJava(req, res, '/api/logs'));

app.use('/api/intruder', intruderRouter);

const server = createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  addClient(ws);
});

// API Routes
app.post('/api/proxy/start', (req, res) => {
  try {
    startProxy(8080);
    res.json({ success: true, message: 'Proxy started on port 8080' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/proxy/stop', (req, res) => {
  try {
    stopProxy();
    res.json({ success: true, message: 'Proxy stopped' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/proxy/intercept', (req, res) => {
  const { enabled } = req.body;
  setInterceptEnabled(enabled);
  res.json({ success: true, interceptEnabled: enabled });
});

app.post('/api/proxy/release', (req, res) => {
  const { requestId, action, modifiedRequest } = req.body;
  // action: 'forward', 'drop'
  interceptionEvents.emit(`release-${requestId}`, { action, modifiedRequest });
  res.json({ success: true });
});

app.get('/api/proxy/certificate', (req, res) => {
  try {
    const certPath = path.resolve(__dirname, '.http-mitm-proxy/certs/ca.pem');
    const fs = require('fs');
    if (!fs.existsSync(certPath)) {
      return res.status(404).send('Certificate not generated yet. Ensure proxy engine is started.');
    }
    const certData = fs.readFileSync(certPath);
    res.setHeader('Content-Type', 'application/x-x509-ca-cert');
    res.setHeader('Content-Disposition', 'attachment; filename="nexus-ca.pem"');
    res.send(certData);
  } catch (err: any) {
    console.error('Download Error:', err);
    res.status(500).send('Corrupted SSL generator.');
  }
});

const PORT = 3000;

server.listen(PORT, () => {
  startProxy(8080);
  console.log(`Backend API with WebSocket running on http://localhost:${PORT}`);
  console.log(`MITM Network Interceptor Engine running on Port 8080`);
});
