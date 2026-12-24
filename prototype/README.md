# HO HO HACKED!

Prototype de l’atelier de Noël, du Reel « Les dossiers du Grinch » à la tournée du Grinch et aux cinq cadeaux. Vue 3, Vite, TypeScript et GSAP.

## Lancer le prototype

```sh
npm ci
npm run dev
```

Ouvre l’adresse affichée par Vite. Pour un essai sur iPad ou téléphone, lance `npm run dev -- --host` et ouvre l’adresse réseau affichée par Vite depuis un appareil sur le même Wi-Fi. Ce mode sert aux essais locaux. La version publique pourra être ouverte sur n’importe quelle connexion.

## Vérifier

```sh
npx playwright install webkit chromium
npm test
```

Les tests pilotent le build de production en WebKit et Chromium, avec les profils mobiles iPhone et Android. Ils vérifient la révélation, la réinitialisation, l’affichage du mot de passe, le débordement horizontal et l’absence de requête pendant l’interaction. L’émulation complète un essai sur appareil physique.

## Publier le prototype

`npm run build` génère un site statique dans `dist/`. Une fois le dossier publié sur un hébergeur HTTPS, le QR code de l’atelier peut pointer vers l’URL publique.

Le prototype demande une adresse mail de lutin et un mot de passe fictifs. Le formulaire ne fait aucune requête et la saisie est effacée lorsque tu passes de la révélation à la tournée, lorsque tu quittes le jeu ou lorsque tu fermes la page.

## Illustration

Portraits du Père Noël et du Grinch fournis pour ce prototype et optimisés pour le mobile.

## Sources pédagogiques

- [Mot de passe unique et gestionnaire](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/bonnes-pratiques/mots-de-passe)
- [Hameçonnage par QR code](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/quishing-hameconnage-qr-code)
- [Double authentification](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/double-authentification)
- [Réagir après un hameçonnage](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing)

## Version locale de l’atelier

Les profils consentants et leurs résultats Have I Been Pwned sont dans `.atelier/profiles.json`, ignoré par Git. Le build normal utilise la version publique. Pour construire et lancer la version locale réservée au réseau de l’atelier :

```sh
npm run build -- --mode atelier
npm run preview -- --mode atelier --host 0.0.0.0 --port 4175 --strictPort
```

Le dossier `dist-atelier/` contient les résultats de l’atelier. Garde-le sur le Mac.

Les logos associés aux incidents sont fournis par le [catalogue Have I Been Pwned](https://haveibeenpwned.com/PwnedWebsites).
