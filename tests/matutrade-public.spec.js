import { test, expect } from '@playwright/test';

test('la landing de MatuTrade muestra el texto y el menú', async ({ page }) => {
  await page.goto('http://localhost:5173/matutrade');
  await expect(page.getByRole('heading', { level: 1, name: 'Lee el mercado.' })).toBeVisible();
  await expect(page.getByText('Opera con criterio, no con corazonadas.').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Una mesa para leer, calcular y medir.' })).toBeVisible();
  await expect(page.getByRole('button', { name: '¿Qué es MatuTrade?' })).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Cómo funciona' }).first()).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Precios' }).first()).toBeVisible();
});

test('el glosario, el blog y el mercado público cargan', async ({ page }) => {
  await page.goto('http://localhost:5173/matutrade/glosario');
  await expect(page.getByRole('heading', { name: 'Glosario' })).toBeVisible();
  await expect(page.getByText('Pip')).toBeVisible();

  await page.goto('http://localhost:5173/matutrade/blog');
  await expect(page.getByRole('link', { name: 'El semáforo no es una orden' })).toBeVisible();

  await page.goto('http://localhost:5173/matutrade/mercados/EURUSD');
  await expect(page.getByRole('heading', { name: 'Euro / dólar' })).toBeVisible();
  await expect(page.getByText('Esto no es una orden').or(page.getByText('No administra dinero'))).toBeVisible();
});
