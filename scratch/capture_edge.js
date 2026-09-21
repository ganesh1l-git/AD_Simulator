const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9222;

  // 1. Launch Edge headless with remote debugging
  const edge = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--window-size=1440,900',
    'about:blank'
  ]);

  // Give Edge 1.5s to open port
  await new Promise(r => setTimeout(r, 1500));

  // 2. Fetch version / websocket url
  let wsUrl = '';
  for (let i = 0; i < 10; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      const data = await res.json();
      wsUrl = data.webSocketDebuggerUrl;
      if (wsUrl) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  if (!wsUrl) {
    console.error('Failed to get CDP wsUrl');
    edge.kill();
    process.exit(1);
  }

  console.log('Connected to CDP:', wsUrl);
  const ws = new WebSocket(wsUrl);

  let reqId = 1;
  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const id = reqId++;
      const handler = (msg) => {
        const parsed = JSON.parse(msg.data);
        if (parsed.id === id) {
          ws.removeEventListener('message', handler);
          resolve(parsed.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  ws.addEventListener('open', async () => {
    console.log('WS opened');
    await send('Target.setDiscoverTargets', { discover: true });
    
    // Create new target for simulation
    const { targetId } = await send('Target.createTarget', { url: 'http://localhost:3000/simulation/new?phase=procure_defender' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

    const sendSession = (method, params = {}) => {
      return new Promise((resolve) => {
        const id = reqId++;
        const handler = (msg) => {
          const parsed = JSON.parse(msg.data);
          if (parsed.id === id) {
            ws.removeEventListener('message', handler);
            resolve(parsed.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id, sessionId, method, params }));
      });
    };

    // Enable console & runtime logs
    await sendSession('Runtime.enable');
    await sendSession('Page.enable');

    ws.addEventListener('message', (msg) => {
      const parsed = JSON.parse(msg.data);
      if (parsed.method === 'Runtime.consoleAPICalled') {
        const text = parsed.params.args.map(a => a.value || a.description).join(' ');
        console.log(`[Browser Console ${parsed.params.type}]:`, text);
      }
      if (parsed.method === 'Runtime.exceptionThrown') {
        console.error('[Browser Exception]:', parsed.params.exceptionDetails);
      }
    });

    console.log('Waiting 5 seconds for simulation hydration & WebGL rendering...');
    await new Promise(r => setTimeout(r, 5000));

    // Capture screenshot
    const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
    const outPath = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e\\shot_cdp_sim.png';
    fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
    console.log('Saved screenshot to:', outPath);

    edge.kill();
    process.exit(0);
  });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
