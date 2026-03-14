const { Proxy } = require('http-mitm-proxy');
import { broadcast } from './websocket';
import { interceptionEvents } from './events';
import { scanRequest, scanResponse } from './scanner';

let proxy: any = null;
let isIntercepting = false;
let requestIdCounter = 0;

export const setInterceptEnabled = (enabled: boolean) => {
    isIntercepting = enabled;
    broadcast('proxy_status', { isIntercepting });
};

export const startProxy = (port: number = 8080) => {
    if (proxy) return;

    proxy = new Proxy();

    proxy.onError((ctx: any, err: any, errorKind: any) => {
        if (err.message && err.message.includes("EADDRINUSE")) {
            console.error('Proxy Port In Use Error');
        } else if (err.message && err.message.includes('socket hang up')) {
            // normal tls dropout
        } else {
            console.error('Proxy Error:', errorKind, err);
        }
    });

    proxy.onRequest(async (ctx: any, callback: any) => {
        const req = ctx.clientToProxyRequest;
        const reqId = ++requestIdCounter;
        ctx.clientToProxyRequest.__reqId = reqId; // Tag the request

        let reqBodyStr = '';
        const reqChunks: Buffer[] = [];

        ctx.onRequestData((ctx: any, chunk: any, cb: any) => {
            reqChunks.push(chunk);
            if (isIntercepting) {
                // Swallow chunk so we can manually send modified body later or unmodified later if forwarded
                return cb(null, null);
            } else {
                // If not intercepting, pass original chunks directly
                return cb(null, chunk);
            }
        });

        ctx.onRequestEnd((ctx: any, cb: any) => {
            if (reqChunks.length > 0) {
                reqBodyStr = Buffer.concat(reqChunks).toString('utf8');
            }

            const requestData = {
                id: reqId,
                method: req.method,
                url: ctx.isSSL ? `https://${req.headers.host}${req.url}` : `http://${req.headers.host}${req.url}`,
                headers: req.headers,
                body: reqBodyStr,
                timestamp: new Date().toISOString()
            };

            // Run automated checks before showing
            scanRequest(reqId, requestData.url, req.headers, reqBodyStr);

            if (isIntercepting) {
                broadcast('request_intercepted', requestData);

                // Wait for user action
                interceptionEvents.once(`release-${reqId}`, (data: any) => {
                    console.log(`[PROXY] Release event triggered for ReqId ${reqId}, Action: ${data.action}`);
                    if (data.action === 'drop') {
                        // Drop the request
                        ctx.proxyToClientResponse.writeHead(502, { 'Content-Type': 'text/plain' });
                        ctx.proxyToClientResponse.end('Request dropped by proxy firewall');
                        return; // do not call cb() to stop the request
                    } else if (data.action === 'forward') {
                        // Apply modified headers/body/method/url
                        if (data.modifiedRequest) {
                            ctx.proxyToServerRequestOptions.headers = data.modifiedRequest.headers;
                            ctx.proxyToServerRequestOptions.method = data.modifiedRequest.method;

                            try {
                                const parsedUrl = new URL(data.modifiedRequest.url);
                                ctx.proxyToServerRequestOptions.path = parsedUrl.pathname + parsedUrl.search;
                                ctx.proxyToServerRequestOptions.host = parsedUrl.hostname;
                                ctx.proxyToServerRequestOptions.port = parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80);
                            } catch (e) {
                                console.error("URL parse error on modified request", e);
                            }

                            // If body was modified, we must overwrite the request data
                            if (data.modifiedRequest.body !== undefined && data.modifiedRequest.body !== reqBodyStr) {
                                const newBodyBuffer = Buffer.from(data.modifiedRequest.body, 'utf8');
                                // updating content length
                                ctx.proxyToServerRequestOptions.headers['content-length'] = newBodyBuffer.length.toString();
                                // We write the new body directly to the server request
                                ctx.proxyToServerRequest.write(newBodyBuffer);
                            } else if (reqChunks.length > 0) {
                                ctx.proxyToServerRequest.write(Buffer.concat(reqChunks));
                            }
                        } else if (reqChunks.length > 0) {
                            ctx.proxyToServerRequest.write(Buffer.concat(reqChunks));
                        }

                        return cb();
                    }
                });
            } else {
                broadcast('request_captured', requestData);
                // CHUNKS WERE ALREADY PASSED ON in onRequestData!
                return cb();
            }
        });

        callback();
    });

    proxy.onResponse(async (ctx: any, callback: any) => {
        const res = ctx.serverToProxyResponse;
        const reqId = ctx.clientToProxyRequest.__reqId || Date.now(); // fallback id

        let resBodyStr = '';
        const resChunks: Buffer[] = [];

        ctx.onResponseData((ctx: any, chunk: any, cb: any) => {
            resChunks.push(chunk);
            return cb(null, chunk);
        });

        ctx.onResponseEnd((ctx: any, cb: any) => {
            if (resChunks.length > 0) {
                resBodyStr = Buffer.concat(resChunks).toString('utf8');
            }

            const responseData = {
                id: reqId,
                statusCode: res.statusCode,
                headers: res.headers,
                body: resBodyStr,
                timestamp: new Date().toISOString()
            };

            // Run automated checks on response
            scanResponse(reqId, res.statusCode, res.headers);

            broadcast('response_captured', responseData);
            cb();
        });

        callback();
    });

    proxy.listen({ port, host: '0.0.0.0', sslCaDir: require('path').resolve(__dirname, '.http-mitm-proxy') }, (err: any) => {
        if (err) {
            console.error('Failed to bind proxy! SSL Directory exists but is corrupted:', err);
            return;
        }
        console.log(`Intercepting proxy successfully bound to 0.0.0.0:${port}`);
    });
    broadcast('proxy_status', { isRunning: true, port });
};

export const stopProxy = () => {
    if (proxy) {
        proxy.close();
        proxy = null;
        broadcast('proxy_status', { isRunning: false });
        console.log('Intercepting proxy stopped');
    }
};
