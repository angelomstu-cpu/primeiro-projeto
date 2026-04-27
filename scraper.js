// Scraper: busca titulos de noticias no G1
const { chromium } = require('playwright');

(async () => {
  console.log('Iniciando scraper de noticias...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto('https://g1.globo.com', { waitUntil: 'domcontentloaded', timeout: 15000 });

  // Pega titulos de noticias
  const titulos = await page.$$eval('a[href*="noticia"]', links =>
    links
      .map(el => el.innerText.trim())
      .filter(t => t.length > 20)
      .slice(0, 10)
  );

  console.log('\n=== NOTICIAS DO G1 ===');
  titulos.forEach((t, i) => console.log(`${i + 1}. ${t}`));

  await browser.close();
  console.log('\nScraping concluido!');
})();
