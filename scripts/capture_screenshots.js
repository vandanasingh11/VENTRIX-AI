import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outputDir = path.resolve(process.cwd(), 'screenshots');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function capture() {
  console.log('Launching Chrome via puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
    defaultViewport: {
      width: 1600,
      height: 1000,
      deviceScaleFactor: 1,
    },
  });

  const page = await browser.newPage();

  const routes = [
    { name: '01_master_intelligence_dashboard.png', url: 'http://localhost:3000/dashboard' },
    { name: '02_new_startup_validation.png', url: 'http://localhost:3000/workspace' },
    {
      name: '03_live_ai_agent_command_center.png',
      url: 'http://localhost:3000/workspace',
      action: async (p) => {
        // Toggle to command center
        await p.evaluate(() => {
          const btn = Array.from(document.querySelectorAll('button')).find(
            (b) => b.textContent && (b.textContent.includes('TOGGLE STATE') || b.textContent.includes('VIEW LIVE'))
          );
          if (btn) btn.click();
        });
        await new Promise((r) => setTimeout(r, 1200));
      },
    },
    { name: '04_startup_intelligence_report_overview.png', url: 'http://localhost:3000/report' },
    { name: '05_financial_decision_lab_forecast.png', url: 'http://localhost:3000/decision-lab?tab=financial' },
    { name: '06_financial_risk_simulation.png', url: 'http://localhost:3000/decision-lab?tab=risk' },
    { name: '07_ai_debate_arena.png', url: 'http://localhost:3000/decision-lab?tab=debate' },
    { name: '08_pitch_deck_studio.png', url: 'http://localhost:3000/pitch-studio' },
  ];

  for (const item of routes) {
    console.log(`Capturing: ${item.name} (${item.url})...`);
    await page.goto(item.url, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 800)); // allow animations and fonts to settle

    if (item.action) {
      await item.action(page);
    }

    const filePath = path.join(outputDir, item.name);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Saved: ${filePath}`);
  }

  await browser.close();
  console.log('All 8 reference screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
