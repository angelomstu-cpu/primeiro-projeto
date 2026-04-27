// Bot de pesquisa: busca algo no Google automaticamente
const { chromium } = require('playwright');

const BUSCA = process.argv[2] || 'Playwright automacao';

(async () => {
  console.log(`Pesquisando: "${BUSCA}"...`);
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto('https://www.google.com');

  // Aceita cookies se aparecer
  try {
    await page.click('button:has-text("Aceitar tudo")', { timeout: 3000 });
  } catch {}

  // Digita a busca
  await page.fill('textarea[name="q"]', BUSCA);
  await page.press('textarea[name="q"]', 'Enter');
  await page.waitForLoadState('networkidle', { timeout: 10000 });

  // Pega os primeiros resultados
  const resultados = await page.$$eval('h3', els =>
    els.map(el => el.innerText).filter(t => t.length > 5).slice(0, 5)
  );

  console.log('\n=== RESULTADOS ===');
  resultados.forEach((r, i) => console.log(`${i + 1}. ${r}`));

  await page.screenshot({ path: 'busca.png' });
  console.log('\nScreenshot salvo em busca.png');

  await browser.close();
})();
