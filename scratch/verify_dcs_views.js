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
  const remotePort = 9226;
  const userDataDir = path.join(__dirname, 'edge_user_data_dcs2');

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
    await cdp.send('Page.navigate', { url: targetUrl });
    await new Promise(r => setTimeout(r, 4000));

    const artifactsDir = 'C:\\Users\\Admin\\.gemini\\antigravity-ide\\brain\\b09d6b90-db14-439a-9c8d-755520fcab96';

    // Click Cockpit BVR
    const res1 = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const target = buttons.find(b => b.textContent && b.textContent.includes('Cockpit BVR'));
        if (target) {
          target.click();
          return 'CLICKED_COCKPIT';
        }
        return 'BUTTON_NOT_FOUND: ' + buttons.map(b => b.textContent).join(' | ');
      })()`
    });
    console.log('Result click cockpit:', res1.result.value);

    await new Promise(r => setTimeout(r, 2000));
    const shotCockpit = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_cockpit_bvr.png'), Buffer.from(shotCockpit.data, 'base64'));
    console.log('✓ Re-captured shot_dcs_cockpit_bvr.png');

    // Click Satellite basemap on F10
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const f10Btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('DCS Tactical Map'));
        if (f10Btn) f10Btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const satBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.trim() === 'Satellite');
        if (satBtn) satBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 2500));
    const shotSatellite = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_dcs_f10_satellite.png'), Buffer.from(shotSatellite.data, 'base64'));
    console.log('✓ Captured shot_dcs_f10_satellite.png');

  } catch (err) {
    console.error('Error:', err);
  } finally {
    proc.kill();
  }
}

run();
