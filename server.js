require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Add Cross-Origin Isolation headers for Zoom SDK (SharedArrayBuffer support)
app.use((req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    next();
});

app.use(express.static('public'));

app.post('/signature', (req, res) => {
    const { meetingNumber, role } = req.body;
    const sdkKey = process.env.ZOOM_SDK_KEY;
    const sdkSecret = process.env.ZOOM_SDK_SECRET;

    if (!sdkKey || !sdkSecret) {
        return res.status(500).json({ error: 'SDK Key or Secret not configured' });
    }

    const iat = Math.round(new Date().getTime() / 1000) - 30;
    const exp = iat + 60 * 60 * 2;

    const oHeader = { alg: 'HS256', typ: 'JWT' };
    const oPayload = {
        sdkKey: sdkKey,
        mn: meetingNumber,
        role: role,
        iat: iat,
        exp: exp,
        tokenExp: exp
    };

    const sHeader = JSON.stringify(oHeader);
    const sPayload = JSON.stringify(oPayload);

    const base64Header = Buffer.from(sHeader).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    const base64Payload = Buffer.from(sPayload).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    const signature = crypto
        .createHmac('sha256', sdkSecret)
        .update(base64Header + '.' + base64Payload)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    const jwt = `${base64Header}.${base64Payload}.${signature}`;

    res.json({
        signature: jwt,
        sdkKey: sdkKey
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
