import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { API_BASE, fetchSigned } from '../utils/api';
import {
    addRequest,
    updateRequestResponse,
    setIntercepting,
    addInterceptedRequest
} from '../store/slices/proxySlice';
import type { AppDispatch } from '../store/store';

export const useProxyWebSocket = () => {
    const dispatch = useDispatch<AppDispatch>();
    const ws = useRef<WebSocket | null>(null);

    useEffect(() => {
        let reconnectInterval: ReturnType<typeof setTimeout>;

        const connect = () => {
            if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
                return;
            }

            const wsUrl = API_BASE.replace(/^http/, 'ws');
            ws.current = new WebSocket(wsUrl);

            ws.current.onopen = () => {
                console.log('WebSocket connected to proxy');
            };

            ws.current.onmessage = (event) => {
                try {
                    const { type, payload } = JSON.parse(event.data);

                    if (type === 'request_captured') {
                        dispatch(addRequest(payload));
                        fetchSigned('/api/logs/save', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(payload)
                        }).catch(e => console.error('Failed to log packet', e));

                    } else if (type === 'request_intercepted') {
                        dispatch(addInterceptedRequest(payload));
                        fetchSigned('/api/logs/save', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(payload)
                        }).catch(e => console.error('Failed to log packet', e));

                    } else if (type === 'response_captured') {
                        dispatch(updateRequestResponse({ id: payload.id, response: payload }));
                        fetchSigned('/api/logs/save-response', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(payload)
                        }).catch(e => console.error('Failed to update log response', e));

                    } else if (type === 'proxy_status') {
                        if (payload.isIntercepting !== undefined) {
                            dispatch(setIntercepting(payload.isIntercepting));
                        }
                    }
                } catch (err) {
                    console.error('WebSocket parsing error:', err);
                }
            };

            ws.current.onerror = (error) => {
                console.error('WebSocket Error:', error);
            };

            ws.current.onclose = () => {
                console.log('WebSocket disconnected. Reconnecting in 3s...');
                reconnectInterval = setTimeout(connect, 3000);
            };
        };

        connect();

        return () => {
            clearTimeout(reconnectInterval);
            if (ws.current) {
                ws.current.onclose = null; // Prevent reconnect loop
                if (ws.current.readyState === WebSocket.OPEN) {
                    ws.current.close();
                }
            }
        };
    }, [dispatch]);
};
