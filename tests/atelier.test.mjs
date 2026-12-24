import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { after, before, describe, test } from 'node:test'
import { chromium, devices, webkit } from 'playwright'
import { preview } from 'vite'

const { profiles, breaches } = JSON.parse(readFileSync(new URL('../src/data/profiles.json', import.meta.url), 'utf8'))
const SECRET = 'Une-fausse-phrase-à-42-rennes-VERIF'
const EMAIL = profiles[0].email

// Empreinte du mot de passe de test, découpée comme le fait le k-anonymat.
const SECRET_HASH = createHash('sha1').update(SECRET).digest('hex').toUpperCase()
const SECRET_PREFIX = SECRET_HASH.slice(0, 5)
const SECRET_SUFFIX = SECRET_HASH.slice(5)
const PWNED_RANGE = /^https:\/\/api\.pwnedpasswords\.com\/range\/[0-9A-F]{5}$/

// Réponse déterministe de l’API, hors ligne. count > 0 ajoute notre suffixe.
function pwnedBody(prefix, count) {
  const lines = [`${'0'.repeat(35)}:0`]
  if (count > 0 && prefix === SECRET_PREFIX) lines.unshift(`${SECRET_SUFFIX}:${count}`)
  return lines.join('\r\n')
}

let server
let base

before(async () => {
  server = await preview({ logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } })
  base = `http://127.0.0.1:${server.httpServer.address().port}/`
})
after(() => server?.close())

for (const [label, engine, device, reducedMotion] of [
  ['iPhone / WebKit', webkit, 'iPhone 13', 'no-preference'],
  ['Android / Chromium', chromium, 'Pixel 7', 'reduce'],
]) {
  describe(label, { concurrency: true }, () => {
    let browser
    before(async () => { browser = await engine.launch() })
    after(() => browser?.close())

    async function open(t, { pwnedCount = 0 } = {}) {
      const context = await browser.newContext({ ...devices[device], reducedMotion })
      t.after(() => context.close())
      // Mocke Pwned Passwords : tests hors ligne et déterministes.
      await context.route(PWNED_RANGE, route => route.fulfill({
        status: 200,
        contentType: 'text/plain',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: pwnedBody(new URL(route.request().url()).pathname.split('/').pop(), pwnedCount),
      }))
      const page = await context.newPage()
      const requests = []
      const errors = []
      page.on('request', request => requests.push(request))
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(base)

      const button = name => page.getByRole('button', { name, exact: true })
      const heading = name => page.getByRole('heading', { name }).waitFor()
      const profileField = page.getByLabel('Choisis ton profil')
      const secretField = page.locator('#game-password')
      const launch = async (email = EMAIL) => {
        await profileField.selectOption(email)
        await secretField.fill(SECRET)
        await button('Lancer le Reel').click()
      }
      const skipToDossier = async email => {
        await launch(email)
        await button('Passer le Reel').click()
        await heading(/^HO HO\s*HACKED/)
      }
      return { page, requests, errors, button, heading, profileField, secretField, launch, skipToDossier }
    }

    const fitsScreen = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

    test('chaque profil affiche ses fuites', async t => {
      const { page, errors, button, heading, profileField, skipToDossier } = await open(t)
      assert.equal(await profileField.locator('option:not([disabled])').count(), profiles.length)

      for (const profile of profiles) {
        await skipToDossier(profile.email)
        await heading(`Le dossier de ${profile.name}`)
        if (profile.breaches.length > 1) await page.locator('summary').click()
        assert.deepEqual(await page.locator('.breach-entry h3').allTextContents(), profile.breaches.map(id => breaches[id].name))
        assert.equal(await page.getByText('Aucune fuite trouvée').count(), profile.breaches.length ? 0 : 1)
        await page.waitForFunction(() => [...document.querySelectorAll('.breach-brand img')].every(img => img.complete))
        assert.equal(await page.locator('.breach-brand img').evaluateAll(images => images.every(img => img.naturalWidth > 0)), true)
        assert.equal(await fitsScreen(page), true)
        await button('Quitter').click()
      }
      assert.deepEqual(errors, [])
    })

    test('le Reel enchaîne sur le dossier', async t => {
      const { page, errors, heading, launch } = await open(t)
      await launch()
      const video = page.locator('.reel-video')
      await page.waitForFunction(() => document.querySelector('.reel-video')?.currentTime > 0)
      await video.evaluate(element => { element.currentTime = element.duration - 0.3 })
      await page.locator('.shot-dossier').waitFor()
      await heading(/^HO HO\s*HACKED/)
      assert.equal(await video.evaluate(element => element.paused), true)
      assert.deepEqual(errors, [])
    })

    test('le parcours va jusqu’aux cinq réflexes, puis se rejoue', async t => {
      const { page, errors, button, heading, profileField, secretField, skipToDossier } = await open(t)
      await skipToDossier()
      await button('Retourner la dernière pièce').click()
      await heading(/Ton mot de passe de jeu/)
      assert.equal(await page.locator('.password-impact strong').textContent(), SECRET)
      await button('Voir où ça mène').click()
      await heading(/La tournée/)
      for (const [door, result] of [
        ['Messagerie', 'Courrier ouvert !'],
        ['Boutique', 'Colis détourné !'],
        ['Réseau social', 'Message publié !'],
        ['Dernière porte', 'Accès bloqué !'],
      ]) {
        await button(door).click()
        await heading(result)
        assert.equal(await button(door).getAttribute('aria-pressed'), 'true')
      }
      await button('Découvrir les cadeaux').click()
      await heading(/Les 5 réflexes/)
      assert.equal(await page.locator('.gift-card').count(), 5)
      assert.equal(await fitsScreen(page), true)
      await button('Rejouer').click()
      assert.equal(await profileField.inputValue(), '')
      assert.equal(await secretField.inputValue(), '')
      assert.deepEqual(errors, [])
    })

    test('le bouton Retour remonte chaque étape', async t => {
      const { page, errors, button, heading, profileField, secretField, skipToDossier } = await open(t)
      await skipToDossier()
      await button('Retourner la dernière pièce').click()
      await button('Voir où ça mène').click()
      await button('Découvrir les cadeaux').click()
      await heading(/Les 5 réflexes/)
      const back = button('Retour')
      await back.click()
      await heading(/La tournée/)
      await back.click()
      await heading(/Ton mot de passe de jeu/)
      assert.equal(await page.locator('.password-impact').count(), 0)
      await back.click()
      await heading(/^HO HO\s*HACKED/)
      await back.click()
      await button('Passer le Reel').waitFor()
      await back.click()
      assert.equal(await page.locator('.reel-video').evaluate(video => video.paused), true)
      assert.equal(await profileField.inputValue(), EMAIL)
      assert.equal(await secretField.inputValue(), '')
      assert.equal(await back.count(), 0)
      assert.deepEqual(errors, [])
    })

    test('le mot de passe reste sur l’appareil', async t => {
      const { page, requests, button, heading, secretField, skipToDossier } = await open(t)
      assert.equal(await button('Lancer le Reel').isDisabled(), true)
      await secretField.fill(SECRET)
      await button('Afficher le mot de passe').click()
      assert.equal(await secretField.getAttribute('type'), 'text')
      await button('Masquer le mot de passe').click()
      assert.equal(await secretField.getAttribute('type'), 'password')

      await skipToDossier()
      const main = page.locator('main')
      assert.equal((await main.textContent()).includes(SECRET), false)
      await button('Retourner la dernière pièce').click()
      await button('Voir où ça mène').click()
      await heading(/La tournée/)
      assert.equal((await main.textContent()).includes(SECRET), false)
      await button('Quitter').click()
      assert.equal(await secretField.inputValue(), '')

      assert.equal(await page.evaluate(() => !!(localStorage.length || sessionStorage.length || document.cookie)), false)
      // Seules deux destinations : le site, et l’API Pwned Passwords — avec le seul préfixe.
      for (const request of requests) {
        const url = request.url()
        assert.equal(request.method(), 'GET')
        assert.ok(url.startsWith(base) || PWNED_RANGE.test(url), `requête inattendue : ${url}`)
        assert.equal(url.includes(encodeURIComponent(SECRET)), false)
        assert.equal(url.toLowerCase().includes(SECRET.toLowerCase()), false)
      }
      // La vérification des fuites a bien eu lieu, sans jamais envoyer le mot de passe en entier.
      const lookups = requests.filter(request => PWNED_RANGE.test(request.url()))
      assert.ok(lookups.length > 0)
      assert.ok(lookups.every(request => request.url().endsWith(`/range/${SECRET_PREFIX}`)))
    })

    test('le compteur de fuites alerte sur un mot de passe connu', async t => {
      const { page, errors, button, heading, skipToDossier } = await open(t, { pwnedCount: 4823 })
      await skipToDossier()
      await button('Retourner la dernière pièce').click()
      await heading(/Ton mot de passe de jeu/)
      const result = page.locator('.pwned-result')
      await result.getByText(/Déjà vu/).waitFor()
      // Nombre mis en forme à la française (espace insécable comme séparateur).
      assert.match(await result.locator('.pwned-line strong').textContent(), /4\s*823/)
      assert.equal(await result.locator('.pwned-safe').count(), 0)
      assert.deepEqual(errors, [])
    })

    test('le compteur rassure sur un mot de passe inédit', async t => {
      const { page, errors, button, heading, skipToDossier } = await open(t, { pwnedCount: 0 })
      await skipToDossier()
      await button('Retourner la dernière pièce').click()
      await heading(/Ton mot de passe de jeu/)
      await page.locator('.pwned-safe').getByText(/Jamais vu/).waitFor()
      assert.deepEqual(errors, [])
    })
  })
}
