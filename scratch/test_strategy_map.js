const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9295;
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

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');

    // Wait until canvas is mounted and rendered
    console.log('Waiting for 3D Canvas to mount and render...');
    for (let i = 0; i < 30; i++) {
      const res = await sendSession('Runtime.evaluate', {
        expression: '!!document.querySelector("canvas")',
        returnByValue: true
      });
      if (res.result && res.result.value) {
        console.log('3D Canvas detected!');
        break;
      }
      await new Promise(r => setTimeout(r, 600));
    }
    // Give 3.5 seconds for WebGL frame and textures to render
    await new Promise(r => setTimeout(r, 3500));

    const brainDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e';

    const capture = async (name) => {
      const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${brainDir}\\${name}`, Buffer.from(base64Data, 'base64'));
      console.log(`Saved screenshot: ${name}`);
    };

    // 1. Initial 3D Holographic Realistic Strategy Map (National Overview)
    await capture('shot_strategy_map_3d_national.png');

    // 2. Camera Preset: Northern LAC (Ladakh / Himalayas Elevation)
    console.log('Switching to Northern LAC camera preset...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Northern LAC'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2200));
    await capture('shot_strategy_map_3d_northern.png');

    // 3. Camera Preset: Western Front (Ambala, Halwara, Adampur, Pathankot)
    console.log('Switching to Western Front camera...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Western Front'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2200));
    await capture('shot_strategy_map_3d_western.png');

    // 4. Click "Simulate Incursion"
    console.log('Activating Threat Incursion simulation...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Simulate Incursion'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2500));
    await capture('shot_strategy_map_3d_incursion.png');

    // 5. Inspect an Army Base (e.g. IX Corps Pathankot)
    console.log('Selecting an entity to inspect...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Pathankot Base'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));
    await capture('shot_strategy_map_3d_inspected_army.png');

    // 6. Switch to 2D Tactical C2 Vector Map
    console.log('Switching to 2D Tactical C2 map...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('2D Tactical C2'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2000));
    await capture('shot_strategy_map_2d_tactical.png');

    await send('Target.closeTarget', { targetId });
    edge.kill();
    console.log('Strategy Map verification script completed successfully.');
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
