const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9235;
  const edge = spawn(edgePath, [
    '--headless=new',
    '--incognito',
    `--remote-debugging-port=${port}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--window-size=1600,1000',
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
    await send('Target.setDiscoverTargets', { discover: true });
    const { targetId } = await send('Target.createTarget', { url: 'http://localhost:3000/simulation/new' });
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

    await sendSession('Runtime.enable');
    await sendSession('Page.enable');

    console.log('Waiting 3s for page load...');
    await new Promise(r => setTimeout(r, 3000));

    // Evaluate script to deploy units and click execute
    const evalCode = `
      (async () => {
        // Find Phase 3 tab if not active
        const tabs = Array.from(document.querySelectorAll('button'));
        const phase3 = tabs.find(t => t.textContent && t.textContent.includes('3. Defense Shield'));
        if (phase3) phase3.click();

        await new Promise(r => setTimeout(r, 600));

        // Click deploy unit buttons
        const deployBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent && b.textContent.includes('+ Deploy Unit'));
        for (let i = 0; i < Math.min(3, deployBtns.length); i++) {
          deployBtns[i].click();
          await new Promise(r => setTimeout(r, 200));
        }

        await new Promise(r => setTimeout(r, 500));

        // Click Execute Simulation
        const execBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Execute Simulation'));
        if (execBtn) {
          execBtn.click();
          console.log('Clicked Execute Simulation');
        }

        await new Promise(r => setTimeout(r, 1000));

        // Switch to 3D Holo View if available
        const view3DBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('3D Tactical Holo'));
        if (view3DBtn) {
          view3DBtn.click();
          console.log('Switched to 3D Tactical Holo');
        }
      })();
    `;

    await sendSession('Runtime.evaluate', { expression: evalCode, awaitPromise: true });

    console.log('Simulating for 5 seconds...');
    await new Promise(r => setTimeout(r, 5000));

    const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
    const outPath = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e\\shot_3d_badges.png';
    fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
    console.log('Saved shot_3d_badges.png');

    edge.kill();
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
