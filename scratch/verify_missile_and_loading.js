const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9246;
  const edge = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--window-size=1440,900',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1800));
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

    const brainDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\b09d6b90-db14-439a-9c8d-755520fcab96';

    const capture = async (name) => {
      const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(brainDir, name), Buffer.from(base64Data, 'base64'));
      console.log(`Saved screenshot: ${name}`);
    };

    // Wait 1.5s - verify loading / countdown HUD
    await new Promise(r => setTimeout(r, 1500));
    await capture('shot_countdown_briefing.png');

    // Click "Hypersonic Salvo" preset to test Agni-P missiles
    console.log('Selecting Hypersonic Salvo scenario (Agni-P M12)...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Hypersonic Salvo'));
        if (btn) btn.click();
      })()`
    });

    // Wait 1.5s for countdown HUD over Agni-P scenario
    await new Promise(r => setTimeout(r, 1500));
    await capture('shot_agni_p_countdown.png');

    // Wait 3.5s for countdown to finish and missiles to commence flight
    await new Promise(r => setTimeout(r, 3500));
    await capture('shot_agni_p_flight.png');

    // Click "Threat Cam" for close-up view of missile
    console.log('Switching to Threat Cam for missile close-up...');
    await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.textContent.includes('Threat Cam') || b.textContent.includes('Shaheen') || b.textContent.includes('Agni'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1500));
    await capture('shot_missile_closeup.png');

    // Inspect simulation state
    const evalResult = await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const timeEl = document.querySelector('.font-mono.font-bold.text-sky-400');
        return {
          timeText: timeEl ? timeEl.textContent : 'none',
        };
      })()`,
      returnByValue: true
    });
    console.log('Simulation HUD Status:', evalResult.result.value);

    await send('Target.closeTarget', { targetId });
    edge.kill();
    console.log('Test completed successfully.');
    process.exit(0);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
