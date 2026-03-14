import { broadcast } from './websocket';

interface VulnerabilityEvent {
    reqId: string | number;
    type: string;
    severity: 'High' | 'Medium' | 'Low';
    description: string;
}

const XSS_PAYLOADS = [/<script>/i, /javascript:/i, /onerror=/i, /onload=/i];
const SQLI_PAYLOADS = [/UNION\s+SELECT/i, /OR\s+1=1/i, /'\s*--/i, /"\s*OR\s*"/i];

// Passively checks Request Data before it hits the server
export const scanRequest = (reqId: string | number, url: string, headers: any, body: string) => {
    const fullRequestStr = `${url} ${JSON.stringify(headers)} ${body}`;

    // 1. Check for XSS
    for (const pattern of XSS_PAYLOADS) {
        if (pattern.test(fullRequestStr)) {
            emitVulnerability({
                reqId,
                type: 'Potential XSS',
                severity: 'High',
                description: `Suspicious XSS payload detected matching pattern: ${pattern.toString()}`
            });
            break; // Don't spam same type
        }
    }

    // 2. Check for SQL Injection
    for (const pattern of SQLI_PAYLOADS) {
        if (pattern.test(fullRequestStr)) {
            emitVulnerability({
                reqId,
                type: 'Potential SQLi',
                severity: 'High',
                description: `Suspicious SQLi payload detected matching pattern: ${pattern.toString()}`
            });
            break;
        }
    }
};

// Passively checks Response Data as it returns to client
export const scanResponse = (reqId: string | number, statusCode: number, headers: any) => {

    // 1. Missing Security Headers
    let missingHeaders = [];
    if (!headers['content-security-policy']) missingHeaders.push('CSP');
    if (!headers['x-frame-options']) missingHeaders.push('X-Frame-Options');
    if (!headers['strict-transport-security']) missingHeaders.push('HSTS');
    if (!headers['x-content-type-options']) missingHeaders.push('X-Content-Type-Options');

    if (missingHeaders.length > 0) {
        emitVulnerability({
            reqId,
            type: 'Missing Security Headers',
            severity: 'Low',
            description: `Response is missing: ${missingHeaders.join(', ')}`
        });
    }

    // 2. CORS Misconfiguration check (very naive check)
    if (headers['access-control-allow-origin'] === '*') {
        emitVulnerability({
            reqId,
            type: 'Permissive CORS',
            severity: 'Medium',
            description: `Wildcard origin (*) detected in Access-Control-Allow-Origin.`
        });
    }
};

const emitVulnerability = (event: VulnerabilityEvent) => {
    console.log(`[VULNERABILITY DETECTED]: ${event.type} on req #${event.reqId}`);
    broadcast('vulnerability_detected', event);
};
