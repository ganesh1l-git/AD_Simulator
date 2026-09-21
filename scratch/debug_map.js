const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9265;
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

    const url = 'http://localhost:3000/map';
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

    ws.addEventListener('message', (msg) => {
      const p = JSON.parse(msg.data);
      if (p.method === 'Runtime.consoleAPICalled') {
        console.log('[BROWSER CONSOLE]', p.params.type, p.params.args.map(a => a.value || a.description).join(' '));
      }
      if (p.method === 'Runtime.exceptionThrown') {
        console.error('[BROWSER EXCEPTION]', p.params.exceptionDetails);
      }
    });

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');
    await sendSession('Console.enable');

    await new Promise(r => setTimeout(r, 3000));

    // Check what elements are rendered inside the map container
    const domInfo = await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const c = document.querySelector('.card.p-0');
        return {
          innerHTML: c ? c.innerHTML.slice(0, 500) : 'NOT FOUND',
          canvas: !!document.querySelector('canvas'),
          svg: !!document.querySelector('svg')
        };
      })()`,
      returnByValue: true
    });
    console.log('DOM INFO:', domInfo);

    await send('Target.closeTarget', { targetId });
    edge.kill();
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
