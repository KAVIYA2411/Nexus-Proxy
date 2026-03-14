import express from 'express';
import { broadcast } from './websocket';

const router = express.Router();

router.post('/attack', async (req, res) => {
    const { baseRequest, payloads, positionMarker } = req.body;

    if (!baseRequest || !payloads || !Array.isArray(payloads) || !positionMarker) {
        return res.status(400).json({ error: 'Invalid intruder configuration' });
    }

    res.json({ message: 'Attack started', totalPayloads: payloads.length });

    console.log(`[INTRUDER] Starting attack with ${payloads.length} payloads`);

    // We process payloads sequentially with a tiny delay to not kill the node process
    for (let i = 0; i < payloads.length; i++) {
        const payload = payloads[i];

        // Inject payload
        let targetDoc = typeof baseRequest.body === 'string' ? baseRequest.body : JSON.stringify(baseRequest.body);
        let targetUrl = baseRequest.url;

        // Replace markers in URL (for GET parameters)
        targetUrl = targetUrl.split(positionMarker).join(payload);

        // Replace markers in Body (for POST/PUT)
        if (targetDoc && typeof targetDoc === 'string') {
            targetDoc = targetDoc.split(positionMarker).join(payload);
        }

        const startTime = Date.now();
        let statusCode = 0;
        let responseLength = 0;
        let error = null;

        try {
            const fetchRes = await fetch(targetUrl, {
                method: baseRequest.method,
                headers: baseRequest.headers,
                body: ['GET', 'HEAD'].includes(baseRequest.method) ? undefined : targetDoc
            });

            const text = await fetchRes.text();
            statusCode = fetchRes.status;
            responseLength = text.length;

        } catch (err: any) {
            statusCode = 0;
            error = err.message;
        }

        const latency = Date.now() - startTime;

        broadcast('intruder_result', {
            id: i + 1,
            payload,
            statusCode,
            responseLength,
            latency,
            error
        });

        // Small delay to prevent network flood on local dev
        await new Promise(r => setTimeout(r, 50));
    }

    console.log(`[INTRUDER] Attack finished`);
});

export default router;
