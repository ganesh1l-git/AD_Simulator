const fs = require('fs');
const { spawn } = require('child_process');

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const port = 9235;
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

    const targets = [
      { name: 'shot_phase_config.png', url: 'http://localhost:3000/simulation/new?phase=config', wait: 2000 },
      { name: 'shot_phase_attacker.png', url: 'http://localhost:3000/simulation/new?phase=procure_attacker', wait: 2500 },
      { name: 'shot_phase_defender.png', url: 'http://localhost:3000/simulation/new?phase=procure_defender', wait: 2500 },
      { name: 'shot_phase_sim_3d.png', url: 'http://localhost:3000/simulation/new?phase=simulate', wait: 5000 },
      { name: 'shot_dashboard_final.png', url: 'http://localhost:3000/', wait: 3000 }
    ];

    for (const item of targets) {
      console.log(`Opening ${item.url}...`);
      const { targetId } = await send('Target.createTarget', { url: item.url });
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
      await new Promise(r => setTimeout(r, item.wait));

      const { data: base64Data } = await sendSession('Page.captureScreenshot', { format: 'png' });
      const outPath = `C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\ea6579a1-a527-49d5-b593-751f0a3e455e\\${item.name}`;
      fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
      console.log(`Saved ${item.name}`);

      await send('Target.closeTarget', { targetId });
    }

    edge.kill();
    process.exit(0);
  });
}
run().catch(e => { console.error(e); process.exit(1); });
