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
        if (msg.method === 'Runtime.consoleAPICalled') {
          console.log('[BROWSER CONSOLE]', msg.params.type, msg.params.args.map(a => a.value || a.description).join(' '));
        }
        if (msg.method === 'Runtime.exceptionThrown') {
          console.error('[BROWSER EXCEPTION]', msg.params.exceptionDetails);
        }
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
  const remotePort = 9232;
  const userDataDir = path.join(__dirname, 'edge_user_data_inspect');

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

    // Check battery cards
    const checkCards = await cdp.send('Runtime.evaluate', {
      expression: `
        const cards = Array.from(document.querySelectorAll('div[title]')).map(d => ({
          title: d.getAttribute('title'),
          text: d.innerText
        }));
        JSON.stringify(cards);
      `,
      returnByValue: true
    });
    console.log('Cards with title found:', checkCards.result.value);

    // Click the battery card
    const clickResult = await cdp.send('Runtime.evaluate', {
      expression: `
        const card = Array.from(document.querySelectorAll('div')).find(d => 
          d.getAttribute('title') === 'Click to inspect 3D military equipment model'
        );
        if (card) {
          card.click();
          'Clicked card: ' + card.innerText;
        } else {
          'Card not found';
        }
      `,
      returnByValue: true
    });
    console.log('Click result:', clickResult.result.value);

    await new Promise(r => setTimeout(r, 2500));

    // Check if EquipmentInspector DOM is rendered
    const inspectorCheck = await cdp.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('[aria-label="Close Inspector"]');
        el ? 'Inspector IS in DOM: ' + el.parentElement.parentElement.innerText : 'Inspector NOT in DOM';
      `,
      returnByValue: true
    });
    console.log('Inspector DOM check:', inspectorCheck.result.value);

    const artifactsDir = 'C:/Users/Admin/.gemini/antigravity-ide/brain/b09d6b90-db14-439a-9c8d-755520fcab96';
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactsDir, 'shot_interactive_equipment_inspector.png'), Buffer.from(shot.data, 'base64'));
    console.log('✓ Captured shot_interactive_equipment_inspector.png');

  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
  }
}

run();
