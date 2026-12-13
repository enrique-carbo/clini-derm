import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});

test('el diálogo de reinicio cabe y no queda tapado en móvil', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Nuevo paciente' }).click();
  await page.getByLabel('Nombre completo').fill('Paciente Móvil');
  await page.getByLabel('Historia clínica / ID').fill('HC-MOV');
  await page.getByRole('button', { name: 'Guardar paciente' }).click();

  await page.getByRole('button', { name: '1', exact: true }).first().click();
  await page.getByRole('button', { name: 'Reiniciar escala', exact: true }).click();

  const metrics = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const rect = dialog?.getBoundingClientRect();
    const confirm = [...(dialog?.querySelectorAll('button') ?? [])].find(
      (button) => button.textContent?.trim() === 'Reiniciar escala'
    );
    const buttonRect = confirm?.getBoundingClientRect();
    const hit = buttonRect
      ? document.elementFromPoint(
          buttonRect.x + buttonRect.width / 2,
          buttonRect.y + buttonRect.height / 2
        )
      : null;

    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      dialogRight: rect?.right ?? Infinity,
      dialogBottom: rect?.bottom ?? Infinity,
      hitIsConfirm: hit === confirm,
    };
  });

  expect(metrics.scrollWidth).toBe(metrics.innerWidth);
  expect(metrics.dialogRight).toBeLessThanOrEqual(metrics.innerWidth);
  expect(metrics.dialogBottom).toBeLessThanOrEqual(844);
  expect(metrics.hitIsConfirm).toBe(true);

  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Reiniciar escala' })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
