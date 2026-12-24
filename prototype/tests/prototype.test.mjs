import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { spawn } from 'node:child_process'
import { chromium, devices, webkit } from 'playwright'

const port = process.env.PROTOTYPE_TEST_PORT ?? '4173'
const base = `http://127.0.0.1:${port}`
let server

before(async () => {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { stdio: 'pipe' })
  await new Promise((resolve, reject) => {
    server.stdout.on('data', chunk => { if (chunk.toString().includes(base)) resolve() })
    server.stderr.on('data', chunk => { if (chunk.toString().includes('error')) reject(Error(chunk.toString())) })
    server.once('exit', code => reject(Error(`Vite preview exited with code ${code}`)))
  })
})

after(() => server?.kill())

for (const [label, engine, device, reducedMotion] of [
  ['iPhone / WebKit', webkit, devices['iPhone 13'], 'no-preference'],
  ['Android / Chromium', chromium, devices['Pixel 7'], 'reduce'],
]) {
  test(`${label} — simulation, confidentialité et remise à zéro`, async t => {
    const browser = await engine.launch()
    t.after(() => browser.close())
    const context = await browser.newContext({ ...device, reducedMotion })
    const page = await context.newPage()
    const requests = []
    const errors = []
    page.on('request', request => requests.push(request))
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base, { waitUntil: 'networkidle' })

    const alias = 'biscotte-verif@lutins.test'
    const code = 'Une-fausse-phrase-à-42-rennes-VERIF'
    const nameField = page.getByLabel('Ton adresse mail de lutin')
    const passwordField = page.locator('#elf-code')
    const submit = page.getByRole('button', { name: 'Lancer le Reel' })
    assert.equal(await submit.isDisabled(), true)
    await nameField.fill(alias)
    await passwordField.fill(code)
    await page.getByRole('button', { name: 'Afficher le mot de passe' }).click()
    assert.equal(await passwordField.getAttribute('type'), 'text')
    await page.getByRole('button', { name: 'Masquer le mot de passe' }).click()
    assert.equal(await passwordField.getAttribute('type'), 'password')

    await submit.click()
    await page.getByRole('heading', { name: 'Le Reel des dossiers du Grinch' }).waitFor()
    await page.waitForFunction(() => {
      const video = document.querySelector('.reel-video')
      return Number.isFinite(video?.duration) && video?.currentTime > 0
    })
    await page.locator('.reel-video').evaluate(video => { video.currentTime = video.duration - 0.3 })
    await page.getByRole('heading', { name: /HO HO\s*HACKED/ }).waitFor()
    assert.equal((await page.locator('main').textContent()).includes(code), false)
    await page.getByRole('button', { name: 'Retourner la dernière pièce' }).click()
    await page.getByRole('heading', { name: /Ton mot de passe de jeu/ }).waitFor()
    assert.equal(await page.locator('.intercept strong').textContent(), code)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.equal(await page.evaluate(() => !!(localStorage.length || sessionStorage.length || document.cookie)), false)

    await page.getByRole('button', { name: 'Voir où ça mène' }).click()
    await page.getByRole('heading', { name: /La tournée/ }).waitFor()
    assert.equal(await page.locator('.tour-door').count(), 4)
    for (const [door, result] of [
      ['Messagerie', 'Courrier ouvert !'],
      ['Boutique', 'Colis détourné !'],
      ['Réseau social', 'Message publié !'],
      ['Dernière porte', 'Accès bloqué !'],
    ]) {
      const button = page.getByRole('button', { name: door, exact: true })
      await button.click()
      await page.getByRole('heading', { name: result }).waitFor()
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
    }
    assert.equal((await page.locator('main').textContent()).includes(code), false)
    await page.getByRole('button', { name: 'Découvrir les cadeaux' }).click()
    await page.getByRole('heading', { name: /Les 5 réflexes/ }).waitFor()
    const gifts = page.locator('.gift-card')
    assert.equal(await gifts.count(), 5)
    for (const gift of await gifts.all()) {
      assert.equal(await gift.locator('p').isVisible(), true)
    }
    assert.equal(await page.locator('.gift-grid button, .gift-grid summary').count(), 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    const back = page.getByRole('button', { name: 'Retour', exact: true })
    await back.click()
    await page.getByRole('heading', { name: /La tournée/ }).waitFor()
    await back.click()
    await page.getByRole('heading', { name: /Ton mot de passe de jeu/ }).waitFor()
    assert.equal(await page.locator('.password-impact').count(), 0)
    await back.click()
    await page.getByRole('heading', { name: /HO HO\s*HACKED/ }).waitFor()
    await back.click()
    await page.getByRole('button', { name: 'Passer le Reel' }).waitFor()
    await back.click()
    assert.equal(await page.locator('.reel-video').evaluate(video => video.paused), true)
    assert.equal(await nameField.inputValue(), alias)
    assert.equal(await passwordField.inputValue(), '')
    assert.equal(await back.count(), 0)
    await passwordField.fill(code)
    await submit.click()
    await page.getByRole('button', { name: 'Passer le Reel' }).click()
    await page.getByRole('button', { name: 'Retourner la dernière pièce' }).click()
    await page.getByRole('button', { name: 'Voir où ça mène' }).click()
    await page.getByRole('button', { name: 'Découvrir les cadeaux' }).click()
    await page.getByRole('button', { name: 'Rejouer' }).click()
    assert.equal(await nameField.inputValue(), '')
    assert.equal(await passwordField.inputValue(), '')
    await nameField.fill(alias)
    await passwordField.fill(code)
    await submit.click()
    await page.getByRole('button', { name: 'Passer le Reel' }).click()
    await page.getByRole('heading', { name: /HO HO\s*HACKED/ }).waitFor()
    assert.equal(await page.locator('.reel-video').evaluate(video => video.paused), true)
    await page.getByRole('button', { name: 'Quitter' }).click()
    assert.equal(await passwordField.inputValue(), '')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.equal(requests.some(request => request.url().includes(encodeURIComponent(code)) || request.url().includes(encodeURIComponent(alias))), false)
    assert.equal(requests.every(request => new URL(request.url()).origin === base && request.method() === 'GET'), true)
    assert.deepEqual(errors, [])
  })
}
