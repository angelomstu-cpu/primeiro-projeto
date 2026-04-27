const { chromium } = require('playwright');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = 'C:\\Users\\AMS\\AppData\\Local\\Temp\\chrome-temp-profile';

async function deletarEmailsPorBusca(page, query, descricao) {
  console.log(`\n🔍 Buscando: ${descricao}...`);

  await page.goto(`https://mail.google.com/mail/u/0/#search/${encodeURIComponent(query)}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Verifica se tem emails
  const semResultados = await page.$('[data-testid="empty-state"]') ||
                        await page.$('.TD') === null;

  // Clica no checkbox de selecionar tudo (primeira checkbox do header)
  const checkbox = await page.$('div[gh="tl"] .T-Jo-auh');
  if (!checkbox) {
    console.log(`   Nenhum email encontrado para: ${descricao}`);
    return 0;
  }

  await checkbox.click();
  await page.waitForTimeout(1000);

  // Clica em "Selecionar todas as X conversas"
  const selecionarTodas = await page.$('[aria-label*="todas as"]') ||
                           await page.$('.bqA') ||
                           await page.$('span.bqA');
  if (selecionarTodas) {
    await selecionarTodas.click();
    await page.waitForTimeout(500);
  }

  // Clica no botão Excluir (lixeira)
  const btnExcluir = await page.$('[aria-label="Excluir"]') ||
                     await page.$('[data-tooltip="Excluir"]');
  if (btnExcluir) {
    await btnExcluir.click();
    await page.waitForTimeout(2000);
    console.log(`   ✅ Deletados: ${descricao}`);
    return 1;
  } else {
    console.log(`   ⚠️  Botão excluir não encontrado para: ${descricao}`);
    return 0;
  }
}

async function esvaziarLixeira(page) {
  console.log('\n🗑️  Esvaziando lixeira...');
  await page.goto('https://mail.google.com/mail/u/0/#trash');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  const btnEsvaziar = await page.$('[data-action="tr"]') ||
                      await page.$('button:has-text("Esvaziar")') ||
                      await page.$('span:has-text("Esvaziar a lixeira agora")');
  if (btnEsvaziar) {
    await btnEsvaziar.click();
    await page.waitForTimeout(1000);
    // Confirmar dialog
    const confirmar = await page.$('button:has-text("OK")') ||
                      await page.$('[data-action="ok"]');
    if (confirmar) await confirmar.click();
    console.log('   ✅ Lixeira esvaziada!');
  } else {
    console.log('   ℹ️  Lixeira já está vazia ou botão não encontrado.');
  }
}

(async () => {
  console.log('🚀 Abrindo Gmail com seu perfil...');

  let context;
  try {
    context = await chromium.launchPersistentContext(USER_DATA_DIR, {
      executablePath: CHROME_PATH,
      headless: false,
      args: ['--profile-directory=Default'],
      viewport: { width: 1280, height: 900 }
    });
  } catch (e) {
    console.error('❌ Erro ao abrir Chrome:', e.message);
    console.log('💡 Certifique-se de que o Chrome está fechado antes de rodar este script.');
    process.exit(1);
  }

  const page = context.pages()[0] || await context.newPage();

  await page.goto('https://mail.google.com');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  const url = page.url();
  if (url.includes('accounts.google.com')) {
    console.log('❌ Não está logado no Gmail. Faça login manualmente e rode novamente.');
    await context.close();
    process.exit(1);
  }

  console.log('✅ Gmail aberto! Iniciando limpeza...');

  const buscas = [
    { query: 'category:promotions', desc: 'Promoções' },
    { query: 'from:equipe@estude.qconcursos.com', desc: 'QConcursos spam' },
    { query: 'from:avisos@mkt.estuda.com', desc: 'Estuda.com spam' },
    { query: 'from:samsunglatam@br.email.samsung.com', desc: 'Samsung marketing' },
    { query: 'from:contato@boldsnacks.com.br', desc: 'Bold Snacks' },
    { query: 'from:crm@apostaganha.bet.br', desc: 'Aposta Ganha' },
    { query: 'from:nordstrom@eml.nordstrom.com', desc: 'Nordstrom' },
    { query: 'from:noreply@marketing.universalorlando.com', desc: 'Universal Orlando' },
    { query: 'from:support@bareperformancenutrition.com', desc: 'BPN Nutrition' },
    { query: 'from:contact@solacebands.com', desc: 'Solace Bands' },
    { query: 'from:ufc@e.ufc.com', desc: 'UFC marketing' },
    { query: 'from:sac@info.growthsupplements.com.br', desc: 'Growth Supplements' },
    { query: 'from:atendimento@austral.com.br', desc: 'Austral' },
    { query: 'from:contato@thenewscc.com.br', desc: 'The News' },
    { query: 'from:mail@mail.adobe.com', desc: 'Adobe marketing' },
  ];

  for (const { query, desc } of buscas) {
    try {
      await deletarEmailsPorBusca(page, query, desc);
    } catch (e) {
      console.log(`   ⚠️  Erro em "${desc}": ${e.message}`);
    }
  }

  await esvaziarLixeira(page);

  console.log('\n🎉 Limpeza concluída! Pressione Ctrl+C para fechar ou feche o Chrome manualmente.');
  // Manter aberto para o usuário ver
  await page.waitForTimeout(10000);
  await context.close();
})();
