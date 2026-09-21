const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9280;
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
    const url = 'http://localhost:3000/map';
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
        console.error('[BROWSER EXCEPTION]', JSON.stringify(p.params.exceptionDetails));
      }
    });

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');
    await sendSession('Console.enable');

    await new Promise(r => setTimeout(r, 5000));

    // Get WebGL context and any errors
    const webglInfo = await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return 'NO CANVAS';
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return 'NO WEBGL CONTEXT';
        return {
          width: canvas.width,
          height: canvas.height,
          styleWidth: canvas.style.width,
          styleHeight: canvas.style.height,
          error: gl.getError(),
          hasThree: !!window.__THREE__
        };
      })()`,
      returnByValue: true
    });
    console.log('WEBGL INFO:', webglInfo.result);

    await send('Target.closeTarget', { targetId });
    edge.kill();
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
