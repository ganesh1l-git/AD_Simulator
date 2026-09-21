const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9240;
  const edge = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--window-size=1440,900',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));
  const res = await fetch(`http://127.0.0.1:${port}/json/version`);
  const data = await res.json();
  const ws = new WebSocket(data.webSocketDebuggerUrl);

  let reqId = 1;
  const send = (method, params = {}) => new Promise(resolve => {
    const id = reqId++;
    const handler = (msg) => {
      const p = JSON.parse(msg.data);
      if (p.id === id) {
        ws.removeEventListener('message', handler);
        resolve(p.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });

  ws.addEventListener('open', async () => {
    console.log('Connected to Edge CDP...');
    await send('Target.setDiscoverTargets', { discover: true });

    const url = 'http://localhost:3000/simulation/new?phase=simulate';
    console.log(`Opening ${url}...`);
    const { targetId } = await send('Target.createTarget', { url });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

    const sendSession = (method, params = {}) => new Promise(resolve => {
      const id = reqId++;
      const handler = (msg) => {
        const p = JSON.parse(msg.data);
        if (p.id === id) {
          ws.removeEventListener('message', handler);
          resolve(p.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, sessionId, method, params }));
    });

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');

    // Wait for page and 3D canvas to fully mount and initialize Three.js
    await new Promise(r => setTimeout(r, 4500));

    const brainDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e';

    const capture = async (name) => {
      const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${brainDir}\\${name}`, Buffer.from(base64Data, 'base64'));
      console.log(`Saved screenshot: ${name}`);
    };

    // 1. Initial 3D Orbit View
    await capture('shot_3d_tactical_orbit.png');

    // 2. Switch Camera to Top-Down
    console.log('Clicking Top-Down camera mode...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const topDownBtn = btns.find(b => b.textContent.includes('Top-Down'));
        if (topDownBtn) topDownBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));
    await capture('shot_3d_topdown.png');

    // 3. Switch Camera to HQ Cam
    console.log('Clicking HQ Cam mode...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const hqBtn = btns.find(b => b.textContent.includes('HQ Cam'));
        if (hqBtn) hqBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));
    await capture('shot_3d_hq_cam.png');

    // 4. Switch back to Orbit and let simulation run to observe active kinetic intercepts
    console.log('Switching back to Orbit mode and capturing active combat...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const orbitBtn = btns.find(b => b.textContent.includes('Orbit'));
        if (orbitBtn) orbitBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2500));
    await capture('shot_3d_active_engagement.png');

    // 5. Test Inspecting Command HQ in 3D
    console.log('Clicking on Command HQ in 3D canvas...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const evt = new MouseEvent('click', {
            clientX: rect.left + rect.width * 0.5,
            clientY: rect.top + rect.height * 0.74,
            bubbles: true
          });
          canvas.dispatchEvent(evt);
        }
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));
    await capture('shot_3d_inspected_state.png');

    await send('Target.closeTarget', { targetId });
    edge.kill();
    console.log('3D Physics verification finished successfully.');
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
