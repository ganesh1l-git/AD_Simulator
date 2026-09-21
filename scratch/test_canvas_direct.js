const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9285;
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

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');

    await new Promise(r => setTimeout(r, 5000));

    // Evaluate in page: get canvas toDataURL
    const canvasData = await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return 'NO CANVAS';
        return canvas.toDataURL('image/png');
      })()`,
      returnByValue: true
    });

    if (canvasData.result && canvasData.result.value && canvasData.result.value.startsWith('data:image/png;base64,')) {
      const b64 = canvasData.result.value.replace(/^data:image\/png;base64,/, '');
      fs.writeFileSync('scratch/canvas_direct.png', Buffer.from(b64, 'base64'));
      console.log('Saved scratch/canvas_direct.png, length:', b64.length);
    } else {
      console.log('Canvas toDataURL result:', canvasData.result);
    }

    // Now let's click 2D Tactical C2 and take a screenshot of 2D
    console.log('Clicking 2D Tactical C2...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('2D Tactical C2'));
        if (btn) {
          btn.click();
          return 'CLICKED 2D';
        }
        return 'BTN NOT FOUND';
      })()`
    });

    await new Promise(r => setTimeout(r, 2000));

    const { data: base64_2d } = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/map_2d_clicked.png', Buffer.from(base64_2d, 'base64'));
    console.log('Saved scratch/map_2d_clicked.png');

    await send('Target.closeTarget', { targetId });
    edge.kill();
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
