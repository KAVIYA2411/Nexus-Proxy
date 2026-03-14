import { WebSocket } from 'ws';

export let clients: WebSocket[] = [];

export const addClient = (ws: WebSocket) => {
    clients.push(ws);
    ws.on('close', () => {
        clients = clients.filter(c => c !== ws);
    });
};

export const broadcast = (type: string, payload: any) => {
    const message = JSON.stringify({ type, payload });
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
};
