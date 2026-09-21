const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { resolve(data); }
      });
    }).on('error', reject);
  });
}

class SimpleCDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    const WebSocket = require('ws');
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.on('open', () => resolve());
      this.ws.on('error', reject);
      this.ws.on('message', (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.id && this.callbacks.has(msg.id)) {
          const cb = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) cb.reject(new Error(msg.error.message));
          else cb.resolve(msg.result);
        }
      });
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function run() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const remotePort = 9225;
  const userDataDir = path.join(__dirname, 'edge_user_data_dcs');

  console.log(`Launching headless Edge on port ${remotePort}`);
  const proc = spawn(edgePath, [
    `--remote-debugging-port=${remotePort}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank'
  ], { stdio: 'ignore' });

  await new Promise(r => setTimeout(r, 2000));

  try {
    const list = await get(`http://127.0.0.1:${remotePort}/json/list`);
    const page = list.find(t => t.type === 'page') || list[0];
    console.log('Connected to CDP:', page.webSocketDebuggerUrl);

    const cdp = new SimpleCDP(page.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1600,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const targetUrl = 'http://localhost:3000/simulation/new?phase=simulate';
    console.log('Navigating to', targetUrl);
    await cdp.send('Page.navigate', { url: targetUrl });

    console.log('Waiting 5s for simulation page & DCS F10 map to load...');
    await new Promise(r => setTimeout(r, 5000));

    // Capture 1: DCS F10 Tactical Map (Default View)
    const artifactsDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\b09d6b90-db14-439a-9c8d-755520fcab96';
    const shot1 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_f10_map.png'), Buffer.from(shot1.data, 'base64'));
    console.log('✓ Captured shot_dcs_f10_map.png');

    // Start simulation engagement (click engage/resume button)
    console.log('Engaging battle simulation...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Engage') || b.textContent.includes('Resume'));
        if (btn) btn.click();
      `
    });

    // Wait 4s for battle to play out with kinetic intercepts
    await new Promise(r => setTimeout(r, 4000));
    const shot2 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_live_intercept.png'), Buffer.from(shot2.data, 'base64'));
    console.log('✓ Captured shot_dcs_live_intercept.png');

    // Switch to Cockpit BVR [F1]
    console.log('Switching to Cockpit BVR [F1] view...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cockpit BVR'));
        if (btn) btn.click();
      `
    });
    await new Promise(r => setTimeout(r, 2000));
    const shot3 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_cockpit_bvr.png'), Buffer.from(shot3.data, 'base64'));
    console.log('✓ Captured shot_dcs_cockpit_bvr.png');

    // Switch to 3D Arena [F2]
    console.log('Switching to 3D Arena [F2] view...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('3D Arena'));
        if (btn) btn.click();
      `
    });
    await new Promise(r => setTimeout(r, 2000));
    const shot4 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_3d_arena.png'), Buffer.from(shot4.data, 'base64'));
    console.log('✓ Captured shot_dcs_3d_arena.png');

    console.log('All DCS simulation verification screenshots successfully captured!');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    proc.kill();
  }
}

run();
