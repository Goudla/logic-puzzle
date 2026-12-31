import { chromium } from '@playwright/test';
const b = await chromium.launch({ executablePath: '/tmp/chromium', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
for (const n of process.argv.slice(2)) { await p.goto('file:///tmp/icons/' + n + '.html'); await p.addStyleTag({ content: 'body{margin:0}svg{display:block}' }); await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/icons/${n}.png` }); }
await b.close();
