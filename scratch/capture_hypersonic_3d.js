const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9245;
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

    await new Promise(r => setTimeout(r, 3500));

    const brainDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e';

    const capture = async (name) => {
      const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${brainDir}\\${name}`, Buffer.from(base64Data, 'base64'));
      console.log(`Saved screenshot: ${name}`);
    };

    // Click "Hypersonic Salvo" preset
    console.log('Activating Hypersonic Salvo scenario...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Hypersonic Salvo'));
        if (btn) btn.click();
      })()`
    });

    // Wait for scenario to load and threats to advance in ballistic/hypersonic arcs
    await new Promise(r => setTimeout(r, 3000));
    await capture('shot_3d_hypersonic_salvo.png');

    // Wait for midcourse intercept
    await new Promise(r => setTimeout(r, 4000));
    await capture('shot_3d_hypersonic_intercept.png');

    await send('Target.closeTarget', { targetId });
    edge.kill();
    console.log('Hypersonic 3D test completed successfully.');
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
