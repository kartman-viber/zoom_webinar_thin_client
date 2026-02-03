// 1. Setup ZoomMtg
ZoomMtg.setZoomJSLib('https://source.zoom.us/3.10.0/lib', '/av');
ZoomMtg.preLoadWasm();
ZoomMtg.prepareWebSDK();

// Load Custom Language (Marathi)
fetch('/marathi.json')
    .then(response => response.json())
    .then(data => {
        ZoomMtg.i18n.load(data, "mr-IN");
        ZoomMtg.i18n.reload("mr-IN");
        console.log('Marathi language loaded');
    })
    .catch(err => console.error('Failed to load language', err));

const joinBtn = document.getElementById('join-btn');
const zoomUrlInput = document.getElementById('zoom-url');
const displayNameInput = document.getElementById('display-name');
const userEmailInput = document.getElementById('user-email');
const statusMsg = document.getElementById('status-message');
const joinSection = document.getElementById('join-section');

joinBtn.addEventListener('click', async () => {
    const url = zoomUrlInput.value.trim();
    const displayName = displayNameInput.value.trim();
    const userEmail = userEmailInput.value.trim();

    if (!url) {
        showError('Please enter a Zoom URL');
        return;
    }

    const meetingConfig = parseZoomUrl(url);
    if (!meetingConfig) {
        showError('Invalid Zoom URL. Please check the link.');
        return;
    }

    try {
        joinBtn.disabled = true;
        joinBtn.textContent = 'Preparing...';
        statusMsg.textContent = '';

        // 2. Get Signature
        const response = await fetch('/signature', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                meetingNumber: meetingConfig.meetingNumber,
                role: 0
            })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        // 3. Initialize & Join
        ZoomMtg.init({
            leaveUrl: window.location.href,
            success: (success) => {
                console.log('ZoomMtg init success');

                // CRITICAL FIX: The Zoom Client SDK takes over the UI immediately.
                // We must show the root element and hide our custom form NOW,
                // otherwise the user sees "Preparing..." while Zoom is actually trying to render 
                // its own loading/connecting screen (which we were hiding).
                const rootEl = document.getElementById('zmmtg-root');
                const heroEl = document.querySelector('.hero');

                // Show Zoom UI
                rootEl.style.display = 'block';
                rootEl.style.opacity = '1';
                rootEl.style.zIndex = '9999';

                // Hide Custom Form
                if (heroEl) heroEl.style.display = 'none';
                if (joinSection) joinSection.style.display = 'none';

                ZoomMtg.join({
                    signature: data.signature,
                    sdkKey: data.sdkKey,
                    meetingNumber: meetingConfig.meetingNumber,
                    passWord: meetingConfig.password,
                    userName: displayName,
                    userEmail: userEmail,
                    tk: '',
                    success: (success) => {
                        console.log('join meeting success');
                        // No UI changes needed here as we already switched view
                    },
                    error: (error) => {
                        console.error('join meeting error', error);
                        // If join fails, restore our UI so we can show the error
                        rootEl.style.display = 'none';
                        rootEl.style.opacity = '0';
                        rootEl.style.zIndex = '-1';

                        if (heroEl) heroEl.style.display = 'flex'; // or block/grid depending on css, keeping simple
                        if (joinSection) joinSection.style.display = 'block'; // Restore form

                        showError('Join failed: ' + (error.result || error.method || 'Unknown error'));
                        joinBtn.disabled = false;
                        joinBtn.textContent = 'Join Meeting';
                    }
                });
            },
            error: (error) => {
                console.error('init error', error);
                showError('SDK Init failed');
                joinBtn.disabled = false;
                joinBtn.textContent = 'Join Meeting';
            }
        });

    } catch (error) {
        console.error('Zoom Error:', error);
        showError('Failed to join meeting: ' + (error.message || 'Unknown error'));
        joinBtn.disabled = false;
        joinBtn.textContent = 'Join Meeting';
    }
});

function parseZoomUrl(url) {
    try {
        const urlObj = new URL(url);
        let meetingNumber = '';
        const pathParts = urlObj.pathname.split('/');
        const jIndex = pathParts.findIndex(p => p === 'j' || p === 'w' || p === 's');

        if (jIndex !== -1 && pathParts[jIndex + 1]) {
            meetingNumber = pathParts[jIndex + 1];
        } else {
            meetingNumber = pathParts[pathParts.length - 1];
        }

        const password = urlObj.searchParams.get('pwd') || '';

        if (!/^\d+$/.test(meetingNumber)) return null;

        return { meetingNumber, password };
    } catch (e) {
        return null;
    }
}

function showError(msg) {
    statusMsg.textContent = msg;
    statusMsg.style.color = '#ff4d4d';
}
