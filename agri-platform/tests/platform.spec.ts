import { expect, test, type Page } from '@playwright/test'
import { modules } from '../src/modules'
import { handleMockRequest } from '../src/mock/dashboard'
import { formatTime, formatValue } from '../src/shared/format'

async function switchOption(page: Page, trigger: RegExp, option: RegExp) {
  await page.getByRole('button', { name: trigger }).click()
  await page.getByRole('button', { name: option }).click()
}

test('all eight cards, navigation links and dashboard links reach their group', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  await expect(main.locator('.module-link')).toHaveCount(8)
  await page.getByRole('button', { name: 'List view' }).click()
  await expect(page.locator('.module-list a')).toHaveCount(8)
  await page.getByRole('button', { name: 'Grid view' }).click()
  for (const mod of modules) {
    await main.locator('a[href="/' + mod.id + '"]').click()
    await expect(page).toHaveURL('/' + mod.id)
    await expect(page.getByRole('heading', { name: mod.name })).toBeVisible()
    await expect(main.getByText('Coming soon')).toBeVisible()
    await expect(main.getByText('Owned by Group ' + mod.group)).toBeVisible()
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText(mod.name)
    await page.getByRole('link', { name: 'Back to dashboard' }).click()
    const card = main.locator('.summary-card').filter({ hasText: mod.name })
    await expect(card).toHaveCount(1)
    const links = await card.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))
    expect(links.length).toBeLessThanOrEqual(4)
    expect(links.every(href => href === '/' + mod.id)).toBe(true)
    await card.locator('a').last().click()
    await expect(page).toHaveURL('/' + mod.id)
    await page.getByRole('link', { name: 'Home', exact: true }).click()
  }
})

test('switching persona or company replaces summaries and preserves worker privacy', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Go to Dashboard').click()
  await expect(page.locator('main')).toContainText('Arjun Mehta')
  await expect(page.locator('main')).toContainText('Buyer')
  await expect(page.getByText('Not available')).toHaveCount(1)
  await expect(page.locator('time')).toContainText('IST')
  await expect(page.locator('main')).toContainText('INR 1,24,500')
  await expect(page.locator('main')).toContainText('RUB 36,900')
  await expect(page.locator('.summary-card').first().locator('tr')).toHaveCount(0)

  await switchOption(page, /Switch company/, /^Harvest Foods/)
  await expect(page.locator('main')).toContainText('INR 68,200')
  await switchOption(page, /Switch demo role/, /^Seller/)
  await expect(page.getByText('Active listings')).toBeVisible()
  await switchOption(page, /Switch demo role/, /^Machine Owner/)
  await expect(page.getByText('My machines')).toBeVisible()
  await switchOption(page, /Switch demo role/, /^Worker/)
  await expect(page.getByText('Personal / No Company')).toBeVisible()
  await expect(page.getByText('My earnings')).toBeVisible()
  await expect(page.locator('nav a')).toHaveCount(10)
  await expect(page.locator('tr')).toHaveCount(3)
  await expect(page.locator('main')).not.toContainText(/RUB|Open invoices|Active workers|Payable|Receivable/)
  await switchOption(page, /Switch company/, /^Green Valley Farms/)
  await expect(page.getByText('My machines')).toBeVisible()
  await switchOption(page, /Switch company/, /^No company/)
  await expect(page.getByText('My assignments')).toBeVisible()
})

test('sign out prevents direct entry and browser back from exposing dashboard', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/dashboard')
  await expect(page).toHaveURL('/')
  await page.goBack()
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(0)
  await expect(page.locator('nav a')).toHaveCount(1)
  await page.locator('main').getByText('Sign in', { exact: true }).click()
  await expect(page.getByText('Go to Dashboard')).toBeVisible()
})

test('mobile drawer navigates and demo controls can simulate and recover from empty and error responses', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const open = page.getByRole('button', { name: 'Open navigation' })
  await open.click()
  await page.getByRole('dialog').getByRole('link', { name: 'Logistics' }).click()
  await expect(page).toHaveURL('/logistics')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const [mode, message, recovery] of [
    ['error', 'Dashboard unavailable', 'Try again'],
    ['empty', 'No summaries yet', 'Restore sample data'],
  ]) {
    await open.click()
    await page.getByRole('dialog').getByText('Demo controls').click()
    await page.getByLabel('Dashboard response').selectOption(mode)
    await page.getByRole('button', { name: 'View dashboard' }).click()
    await expect(page.getByText(message)).toBeVisible()
    await page.getByText(recovery).click()
    await expect(page.locator('.summary-card')).toHaveCount(8)
  }
  await switchOption(page, /Switch demo role/, /^Worker/)
  await expect(page.getByText('My earnings')).toBeVisible()
})

test('no horizontal overflow on narrow phones, tablets, or laptops', async ({ page }) => {
  for (const path of ['/', '/dashboard', '/billing']) {
    await page.goto(path)
    if (path === '/dashboard') await expect(page.locator('.summary-card')).toHaveCount(8)
    for (const width of [320, 375, 390, 540, 680, 768, 820, 1024, 1199, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }
})

test('phone switchers show full options within the viewport', async ({ page }) => {
  await page.goto('/')
  for (const width of [320, 390, 680]) {
    await page.setViewportSize({ width, height: 640 })
    for (const name of [/Switch company/, /Switch demo role/]) {
      await page.getByRole('button', { name }).click()
      const bounds = await page.locator('.dropdown-panel').boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
      await expect(page.locator('.dropdown-panel button > span').first()).toBeVisible()
      await page.keyboard.press('Escape')
    }
  }
  await switchOption(page, /Switch company/, /^No company/)
  await page.getByText('Go to Dashboard').click()
  await expect(page.getByText('My earnings')).toBeVisible()
})

test('mock GET validates scope, paginates, and formats without conversion', async () => {
  const url = 'http://localhost/api/v1/integration/dashboard?page=2&pageSize=3'
  const request = (headers: HeadersInit) => handleMockRequest(new Request(url, { headers }), 'normal')
  expect((await request({})).status).toBe(401)
  expect((await request({ Authorization: 'Bearer mock-buyer' })).status).toBe(403)
  expect((await request({ Authorization: 'Bearer mock-worker', 'X-Company-Id': 'green' })).status).toBe(403)
  const response = await request({ Authorization: 'Bearer mock-buyer', 'X-Company-Id': 'green' })
  const result = await response.json()
  expect(result).toMatchObject({ page: 2, pageSize: 3, total: 8 })
  expect(result.items).toHaveLength(3)
  expect(result.items[0]).toMatchObject({ moduleId: 'documents', status: 'unavailable' })
  expect(formatTime('2026-06-15T22:00:00Z')).toMatch(/16 Jun 2026.*3:30.*IST/)
  for (const currency of ['INR', 'RUB'] as const) {
    expect(formatValue({ amount: 425.25, currency })).toMatch(new RegExp(currency + '\\s425.25'))
  }
})
