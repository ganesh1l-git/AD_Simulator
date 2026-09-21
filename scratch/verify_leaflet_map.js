const fs = require('fs');
const { spawn } = require('child_process');

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9224;
  const artifactDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\b09d6b90-db14-439a-9c8d-755520fcab96';

  console.log('Launching headless Edge on port', port);
  const edge = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--window-size=1600,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));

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
    console.log('WS opened. Navigating to http://localhost:3000/map ...');
    await send('Target.setDiscoverTargets', { discover: true });
    
    const { targetId } = await send('Target.createTarget', { url: 'http://localhost:3000/map' });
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

    console.log('Waiting 5s for Leaflet map tiles and markers to load...');
    await new Promise(r => setTimeout(r, 5000));

    // 1. Capture Satellite View
    const shot1 = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${artifactDir}\\shot_leaflet_satellite.png`, Buffer.from(shot1.data, 'base64'));
    console.log('✓ Captured shot_leaflet_satellite.png');

    // 2. Click Dark C2 tile provider
    console.log('Switching to Dark C2 tiles...');
    await sendSession('Runtime.evaluate', {
      expression: `
        (() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const darkBtn = btns.find(b => b.textContent.includes('Dark C2'));
          if (darkBtn) darkBtn.click();
        })()
      `
    });

    await new Promise(r => setTimeout(r, 2500));
    const shot2 = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${artifactDir}\\shot_leaflet_dark.png`, Buffer.from(shot2.data, 'base64'));
    console.log('✓ Captured shot_leaflet_dark.png');

    // 3. Trigger Incursion simulation
    console.log('Triggering Incursion simulation...');
    await sendSession('Runtime.evaluate', {
      expression: `
        (() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const incursionBtn = btns.find(b => b.textContent.includes('Simulate Incursion'));
          if (incursionBtn) incursionBtn.click();
        })()
      `
    });

    await new Promise(r => setTimeout(r, 3500));
    const shot3 = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${artifactDir}\\shot_leaflet_incursion.png`, Buffer.from(shot3.data, 'base64'));
    console.log('✓ Captured shot_leaflet_incursion.png');

    // 4. Click Scramble Sortie / Track
    console.log('Triggering Scramble Sortie...');
    await sendSession('Runtime.evaluate', {
      expression: `
        (() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const scrambleBtn = btns.find(b => b.textContent.includes('Scramble Sortie'));
          if (scrambleBtn) scrambleBtn.click();
        })()
      `
    });

    await new Promise(r => setTimeout(r, 3000));
    const shot4 = await sendSession('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${artifactDir}\\shot_leaflet_cockpit.png`, Buffer.from(shot4.data, 'base64'));
    console.log('✓ Captured shot_leaflet_cockpit.png');

    console.log('All Leaflet map verification screenshots successfully captured!');
    edge.kill();
    process.exit(0);
  });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
