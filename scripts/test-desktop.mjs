import { _electron as electron, expect } from '@playwright/test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const profile = await mkdtemp(path.join(tmpdir(), 'blink-desktop-'));
const launchOptions = { args: [path.resolve('desktop'), `--blink-test-profile=${profile}`] };
const note = `Windows desktop persistence ${Date.now()}`;
let application;

try {
  application = await electron.launch(launchOptions);
  let page = await application.firstWindow();
  await expect(page.getByRole('tab', { name: /Today/ })).toBeVisible();
  expect(page.url()).toBe('blink://app/');
  expect(await page.evaluate(() => typeof window.require)).toBe('undefined');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.getByRole('button', { name: 'Create' }).click();
  await page.getByPlaceholder('Capture a thought...').fill(note);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('tab', { name: /Notes/ }).click();
  await expect(page.getByText(note).first()).toBeVisible();
  await page.screenshot({ path: 'tmp/blink-windows.png' });
  await page.reload();
  await expect(page.getByText(note).first()).toBeVisible();
  await application.close();
  application = undefined;

  application = await electron.launch(launchOptions);
  page = await application.firstWindow();
  await page.getByRole('tab', { name: /Notes/ }).click();
  await expect(page.getByText(note).first()).toBeVisible();
  await page.getByRole('button', { name: `Delete note ${note}` }).click();
  await expect(page.getByText(note)).toHaveCount(0);
  expect(errors).toEqual([]);
  console.log('Desktop smoke passed: packaged content, sandbox, create, refresh, restart persistence, delete.');
} finally {
  await application?.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
