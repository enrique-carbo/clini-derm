import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function seedAssessment(page: Page): Promise<void> {
  await page.goto('/');

  await page.getByRole('button', { name: 'Nuevo paciente' }).click();
  await page.getByLabel('Nombre completo').fill('Paciente E2E');
  await page.getByLabel('Historia clínica / ID').fill('HC-E2E');
  await page.getByRole('button', { name: 'Guardar paciente' }).click();

  // First severity "1" and first area "6" belong to the head region in PASI.
  await page.getByRole('button', { name: '1', exact: true }).first().click();
  await page.getByRole('button', { name: '6', exact: true }).first().click();

  await page.getByRole('button', { name: 'Guardar evaluación' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Guardar evaluación' })
    .click();
  await expect(page.getByText('Evaluación guardada localmente')).toBeVisible();
}

test('registra paciente, guarda evaluación y exporta el PDF', async ({ page }) => {
  await seedAssessment(page);

  await page.getByRole('button', { name: 'Historial' }).click();
  await expect(
    page.getByRole('heading', { name: 'Historial longitudinal de evaluaciones' })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText(/PASI:?\s*0\.6/);

  await page.getByRole('button', { name: 'Evaluación' }).click();
  await page.getByRole('button', { name: 'Exportar informe' }).first().click();
  await expect(page.getByText('Confirmar evaluación').or(page.getByText('Vista previa y exportación de informe'))).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Descargar PDF' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
});

test('exporta un backup cifrado y lo restaura', async ({ page }) => {
  await seedAssessment(page);

  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Copia de seguridad' }).click();

  await page.getByLabel('Contraseña del backup').first().fill('clave-e2e-segura');
  await page.getByLabel('Repetir contraseña').fill('clave-e2e-segura');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Descargar backup cifrado/ }).click(),
  ]);
  const filePath = await download.path();
  expect(filePath).not.toBeNull();

  const envelope = JSON.parse(await readFile(filePath!, 'utf8'));
  expect(envelope.format).toBe('cliniderm-encrypted-backup');
  expect(envelope.encryption.iterations).toBe(600000);
  expect(JSON.stringify(envelope)).not.toContain('Paciente E2E');

  await page.locator('input[type="file"]').setInputFiles(filePath!);
  await expect(page.getByText('Archivo cifrado')).toBeVisible();
  await page.getByLabel('Contraseña del backup').last().fill('clave-e2e-segura');
  await page.getByRole('button', { name: 'Descifrar archivo' }).click();
  await expect(page.getByText(/1 pacientes · 1 evaluaciones/)).toBeVisible();

  await page.getByRole('button', { name: 'Restaurar copia de seguridad' }).click();
  await expect(page.getByText('Copia de seguridad restaurada correctamente')).toBeVisible();
});
