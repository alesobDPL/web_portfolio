import { test, expect } from './fixtures.js';

test('the page loads with the five projects and no problems', async ({ page, problems }) => {
  const response = await page.goto('/');

  expect(response.headers()['content-security-policy']).toContain("default-src 'self'");
  await expect(page.getByRole('heading', { level: 3 })).toHaveText([
    'Ticketera',
    'Rastro',
    'FlowDesk',
    'DocSense',
    'PhoneCaseMaker',
  ]);
  expect(problems).toEqual([]);
});
