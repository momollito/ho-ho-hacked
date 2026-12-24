# HO HO HACKED!

Atelier de Noël familial pour sensibiliser aux fuites de données et à la réutilisation des mots de passe.
Vue 3, TypeScript, Vite et GSAP. Aucun backend.

**Parcours :** choix du profil → Reel → dossier des fuites → mot de passe → tournée du Grinch → cinq réflexes.

## Démarrer

```sh
npm ci
npm run dev              # ajouter « -- --host » pour tester sur un téléphone du même Wi-Fi
```

## Organisation

```
src/
  App.vue                enchaînement des écrans
  usePanelEntrance.ts    focus et animation à l’arrivée sur un écran
  components/            un composant par écran, plus BreachEntry et TourDoors
  data/profiles.json     profils de la famille et fuites associées
  data/copy.ts           textes de la tournée et des réflexes
  styles/                base.css, puis un fichier par écran
  assets/                images et vidéo
public/logos/            un logo par fuite, nommé <id>.png
tests/                   parcours complet sur iPhone et Android émulés
```

## Ajouter un profil ou une fuite

Tout se passe dans `src/data/profiles.json` :

1. Ajoute la personne dans `profiles`, avec les identifiants de ses fuites (`[]` si aucune).
2. Si la fuite est nouvelle, ajoute-la dans `breaches`.
3. Dépose son logo dans `public/logos/<id>.png`.

Ce fichier est inclus dans le site : les adresses sont lisibles par toute personne qui a le lien.

## Tester

```sh
npx playwright install chromium webkit   # la première fois
npm test
```

## Publier

Chaque push sur `main` teste, construit et publie le site (`.github/workflows/site.yml`).
Réglage requis, une seule fois : **Settings → Pages → Source → GitHub Actions**.

## Confidentialité

Le mot de passe de jeu n’est jamais envoyé ni enregistré. Il est effacé en arrivant à la tournée, en quittant ou en fermant la page.

Le compteur « déjà vu N fois » interroge l’API [Pwned Passwords](https://haveibeenpwned.com/API/v3#PwnedPasswords) par **k-anonymat** : on calcule l’empreinte SHA-1 du mot de passe sur l’appareil et on n’envoie que ses **5 premiers caractères**. Le serveur renvoie tous les suffixes de cette tranche ; la comparaison finale se fait en local. Le mot de passe, et même son empreinte complète, ne quittent jamais l’appareil.

## Sources

- Fuites et logos : [Have I Been Pwned](https://haveibeenpwned.com/PwnedWebsites)
- [Mots de passe](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/bonnes-pratiques/mots-de-passe)
- [Double authentification](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/double-authentification)
- [Hameçonnage](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing)
- [Hameçonnage par QR code](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/quishing-hameconnage-qr-code)
