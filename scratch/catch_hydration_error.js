const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9290;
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
    await send('Target.setDiscoverTargets', { discover: true });
    // First create blank target
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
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

    ws.addEventListener('message', (msg) => {
      const p = JSON.parse(msg.data);
      if (p.method === 'Runtime.exceptionThrown') {
        console.error('>>> EXCEPTION THROWN:', JSON.stringify(p.params.exceptionDetails, null, 2));
      }
      if (p.method === 'Runtime.consoleAPICalled') {
        if (p.params.type === 'error' || p.params.type === 'warning') {
          console.log(`>>> CONSOLE ${p.params.type}:`, p.params.args.map(a => a.value || a.description).join(' '));
        }
      }
      if (p.method === 'Log.entryAdded') {
        console.log('>>> LOG ENTRY:', JSON.stringify(p.params.entry));
      }
    });

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');
    await sendSession('Log.enable');

    console.log('Navigating to http://localhost:3000/map...');
    await sendSession('Page.navigate', { url: 'http://localhost:3000/map' });

    await new Promise(r => setTimeout(r, 6000));

    await send('Target.closeTarget', { targetId });
    edge.kill();
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
