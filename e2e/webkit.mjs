/**
 * Plays one level in WebKit, the engine iPhone browsers use, through WebKitGTK's own driver (Linux).
 * Playwright's WebKit covers more and runs in CI. This is for machines that can't download it.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const app = process.env.APP_URL ?? 'http://localhost:4173';
const driver = spawn('WebKitWebDriver', ['--port=4555'], { stdio: 'ignore' });
const call = async (path, body, method = body ? 'POST' : 'GET') => {
  const res = await fetch(`http://127.0.0.1:4555${path}`, { method, body: body && JSON.stringify(body) });
  const { value } = await res.json();
  if (value?.error) throw new Error(`${value.error}: ${value.message}`);
  return value;
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let session;
try {
  await wait(700);
  session = `/session/${(await call('/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { args: ['--automation'] } } } })).sessionId}`;
  const run = (script, ...args) => call(`${session}/execute/sync`, { script, args });
  await call(`${session}/window/rect`, { width: 390, height: 844 });
  await call(`${session}/url`, { url: app });
  await wait(1500);
  const size = await run('return [innerWidth, innerHeight, navigator.userAgent]');
  const press = async (label) => {
    const spot = await run('const e=[...document.querySelectorAll("[role=button],button")].find(e=>(e.getAttribute("aria-label")||e.textContent).startsWith(arguments[0])); if(!e) return null; const b=e.getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2]', label);
    if (!spot) throw new Error(`no button called ${label}`);
    await tap(spot);
  };
  const tap = async ([x, y], times = 1) => {
    const once = [{ type: 'pointerDown', button: 0 }, { type: 'pause', duration: 30 }, { type: 'pointerUp', button: 0 }];
    await call(`${session}/actions`, { actions: [{ type: 'pointer', id: 'finger', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, ...Array(times).fill([...once, { type: 'pause', duration: 60 }]).flat()] }] });
    await wait(350);
  };
  const shot = async (name) => { mkdirSync('test-results/webkit', { recursive: true }); writeFileSync(`test-results/webkit/${name}.png`, Buffer.from(await call(`${session}/screenshot`), 'base64')); };
  const cells = () => run('return [...document.querySelectorAll("[data-testid^=cell-]")].map(e=>{const b=e.getBoundingClientRect(); return [e.getAttribute("aria-label"), b.x+b.width/2, b.y+b.height/2]})');
  await shot('home');
  await press('Play level 1');
  await wait(900);
  await shot('first-level');
  await press('Skip');
  const text = () => run('return document.body.innerText');
  // One wrong try with a real double tap, taken back, then hints to the end.
  const all = await cells();
  const labels = async () => (await cells()).map(([label]) => label).join();
  const start = await labels();
  await tap(all.find(([label]) => label.endsWith('empty')).slice(1), 2);
  if ((await labels()) === start) throw new Error('a double tap did nothing');
  await press('Undo');
  if ((await labels()) !== start) throw new Error('undo did not take it back');
  for (let n = 0; n < 30 && !(await text()).includes('Next level'); n++) for (const label of ['Hint', 'Show me why', 'Do it']) await press(label);
  await wait(900);
  await shot('finished');
  const end = await text();
  if (!end.includes('Next level')) throw new Error(`did not finish: ${end.slice(0, 300)}`);
  console.log(`WebKit finished level 1 at ${size[0]} by ${size[1]}. ${size[2]}`);
} finally {
  if (session) await call(session, undefined, 'DELETE').catch(() => undefined);
  driver.kill();
}
