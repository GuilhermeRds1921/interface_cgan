import { test, expect } from "@playwright/test";

test("evolução, geração reproduzível e comparação de classes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Como a GAN aprende?" }),
  ).toBeVisible();
  await expect(page.locator(".generated-strip").first()).toBeVisible();
  await page.locator("#timeline").fill("1");
  await expect(page.locator(".epoch-number strong")).toContainText("01");
  await page.locator(".control-row select").selectOption("9");
  await expect(page.locator(".generated-strip").first()).toHaveAttribute(
    "alt",
    /Bota/,
  );
  await page.screenshot({ path: "/tmp/cgan-lab-desktop.png", fullPage: true });
  await page
    .getByRole("button", { name: "Gerador condicional", exact: true })
    .click();
  await page.getByLabel("Categoria", { exact: true }).selectOption("9");
  await page
    .getByRole("button", { name: "Gerar imagens", exact: true })
    .click();
  await expect(page.locator(".result-image")).toBeVisible();
  const first = await page.locator(".result-image").getAttribute("src");
  await page
    .getByRole("button", { name: "Gerar imagens", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Gerar imagens", exact: true }),
  ).toBeEnabled();
  expect(await page.locator(".result-image").getAttribute("src")).toBe(first);
  await page.getByLabel("Semente", { exact: true }).fill("456");
  await page
    .getByRole("button", { name: "Gerar imagens", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Gerar imagens", exact: true }),
  ).toBeEnabled();
  expect(await page.locator(".result-image").getAttribute("src")).not.toBe(
    first,
  );
  await page
    .getByRole("button", { name: "Comparação de classes", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Comparar classes", exact: true })
    .click();
  await expect(page.locator(".class-comparison img")).toHaveCount(10);
  expect(errors).toEqual([]);
});

test("leitor LaTeX, índice, busca e link interno", async ({ page }) => {
  await page.goto("/?page=apostila");
  await expect(page.locator(".prose h2").first()).toBeVisible();
  expect(await page.locator(".toc a").count()).toBeGreaterThan(8);
  await page.locator(".toc a").nth(2).click();
  await expect(page).toHaveURL(/#/);
  await page.getByLabel("Pesquisar na documentação").fill("embeddings");
  await expect(page.locator(".search-results button").first()).toBeVisible();
  await page.locator(".search-results button").first().click();
  await expect(page.locator(".prose")).toBeVisible();
  await page.goto("/?page=apostila&doc=conteudo%2Fguia.md");
  await page.getByRole("link", { name: "Ver arquitetura do gerador" }).click();
  await expect(
    page.getByRole("heading", { name: "Duas redes. Uma condição." }),
  ).toBeVisible();
});

test("dados reais, métricas, painéis e navegação em tablet", async ({
  page,
}) => {
  await page.goto("/?page=dataset");
  await page.getByLabel("Categoria", { exact: true }).selectOption("8");
  await expect(page.locator(".dataset-images")).toBeVisible();
  await expect(page.locator(".dataset-images")).toHaveAttribute("alt", /Bolsa/);
  await page.getByRole("button", { name: "Métricas", exact: true }).click();
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
  await page.getByRole("button", { name: "Painel final", exact: true }).click();
  await expect(page.locator(".exported-panel")).toHaveCount(3);
  await page.getByRole("button", { name: "Checkpoints", exact: true }).click();
  await expect(page.getByText("gerador_003.pt", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole("button", { name: "Abrir navegação" }).click();
  await page
    .getByRole("button", { name: "Evolução do aprendizado", exact: true })
    .click();
  await expect(page.locator(".generated-strip").first()).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "/tmp/cgan-lab-tablet.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test('atualização seleciona o último gerador disponível na execução ativa', async ({ page }) => {
  let updated = false;
  await page.route('**/api/runs?*', async route => {
    const response = await route.fetch();
    const data = await response.json();
    const run = data.runs.find((r: {nome: string}) => r.nome === 'noturna_lote64');
    run.checkpoints = run.checkpoints.filter((c: {epoca: number}) => c.epoca <= (updated ? 100 : 99));
    await route.fulfill({json: data});
  });
  await page.goto('/?page=gerador');
  await expect(page.getByLabel('Execução ativa')).toHaveValue('noturna_lote64');
  const checkpoint = page.getByLabel('Checkpoint');
  await expect(checkpoint).toHaveValue('99');
  await checkpoint.selectOption('2');
  updated = true;
  await page.getByRole('button', {name: 'Atualizar artefatos'}).click();
  await expect(checkpoint).toHaveValue('100');
  const request = page.waitForRequest(r => r.url().endsWith('/api/generate'));
  await page.getByRole('button', {name: 'Gerar imagens',exact:true}).click();
  expect((await request).postDataJSON().epoch).toBe(100);
  await expect(page.locator('.result-image')).toBeVisible();
});

test('sem execuções, a biblioteca continua acessível', async ({ page }) => {
  await page.route('**/api/runs?*', route => route.fulfill({json:{runs:[],classes:[]}}));
  await page.goto('/');
  await expect(page.getByRole('heading', {name:'Sem dados disponíveis'})).toBeVisible();
  await page.getByRole('button', {name:'Apostila',exact:true}).click();
  await expect(page.locator('.prose h2').first()).toBeVisible();
});
