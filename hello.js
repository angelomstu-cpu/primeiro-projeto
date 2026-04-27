// Teste basico: abre o Google e tira screenshot
const { chromium } = require('playwright');

(async () => {
  console.log('Iniciando Playwright...');
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log('Abrindo Google...');
  await page.goto('https://www.google.com');
  await page.screenshot({ path: 'google.png' });

  console.log('Screenshot salvo em google.png');
  console.log('Titulo da pagina:', await page.title());

  await browser.close();
  console.log('Concluido!');
})();
