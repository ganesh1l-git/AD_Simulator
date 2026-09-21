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
  const remotePort = 9245;
  const userDataDir = path.join(__dirname, 'edge_user_data_gallery');

  const proc = spawn(edgePath, [
    `--remote-debugging-port=${remotePort}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--disable-gpu',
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

    console.log('Navigating to http://localhost:3000/simulation/new?phase=simulate');
    await cdp.send('Page.navigate', { url: 'http://localhost:3000/simulation/new?phase=simulate' });
    await new Promise(r => setTimeout(r, 4500));

    // Switch to 3D Arena
    await cdp.send('Runtime.evaluate', {
      expression: `
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('3D Arena'));
        if (btn) btn.click();
      `
    });
    await new Promise(r => setTimeout(r, 2000));

    const artifactsDir = 'C:/Users/Admin/.gemini/antigravity-ide/brain/b09d6b90-db14-439a-9c8d-755520fcab96';

    // 1. Capture S-400 Launcher in 3D Turntable
    console.log('Clicking S-400 card...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const card = Array.from(document.querySelectorAll('div[title="Click to inspect 3D military equipment model"]')).find(d => d.textContent.includes('S-400'));
        if (card) card.click();
      `
    });
    await new Promise(r => setTimeout(r, 1800));
    const shot1 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_turntable_s400.png'), Buffer.from(shot1.data, 'base64'));
    console.log('✓ Captured shot_turntable_s400.png');

    // 2. Click JF-17 log item
    console.log('Clicking JF-17 log item...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const log = Array.from(document.querySelectorAll('div[title="Click to inspect equipment in 3D turntable"]')).find(d => d.textContent.includes('JF-17'));
        if (log) log.click();
      `
    });
    await new Promise(r => setTimeout(r, 1800));
    const shot2 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_turntable_fighter_jet.png'), Buffer.from(shot2.data, 'base64'));
    console.log('✓ Captured shot_turntable_fighter_jet.png');

    // 3. Click Wing Loong II log item
    console.log('Clicking Wing Loong II log item...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const log = Array.from(document.querySelectorAll('div[title="Click to inspect equipment in 3D turntable"]')).find(d => d.textContent.includes('Wing Loong'));
        if (log) log.click();
      `
    });
    await new Promise(r => setTimeout(r, 1800));
    const shot3 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_turntable_drone.png'), Buffer.from(shot3.data, 'base64'));
    console.log('✓ Captured shot_turntable_drone.png');

    // 4. Click Babur cruise missile log item
    console.log('Clicking Babur cruise missile log item...');
    await cdp.send('Runtime.evaluate', {
      expression: `
        const log = Array.from(document.querySelectorAll('div[title="Click to inspect equipment in 3D turntable"]')).find(d => d.textContent.includes('Babur'));
        if (log) log.click();
      `
    });
    await new Promise(r => setTimeout(r, 1800));
    const shot4 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_turntable_cruise_missile.png'), Buffer.from(shot4.data, 'base64'));
    console.log('✓ Captured shot_turntable_cruise_missile.png');

    console.log('All gallery screenshots captured successfully!');
  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
  }
}

run();
