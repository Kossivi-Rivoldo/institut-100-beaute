# Institut 100% Beauté — Refonte frontend

Maquette de refonte complète (démo commerciale) du site institut-beaute-spa.com,
réalisée en React + Vite + Tailwind CSS.

## Lancer le projet en local

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173

## Générer une version de production

```bash
npm run build
npm run preview
```

Le dossier `dist/` généré peut être déployé tel quel sur n'importe quel
hébergement statique (Netlify, Vercel, OVH, o2switch, etc.).

## Structure du projet

```
institut-100-beaute/
├── index.html          # Page HTML, charge les polices et les icônes Bootstrap
├── src/
│   ├── main.jsx         # Point d'entrée React
│   ├── App.jsx           # L'intégralité de la plateforme (6 pages)
│   └── index.css         # Directives Tailwind
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

Tout le site tient dans `src/App.jsx` : navigation, panier, réservation,
boutique, etc. C'est volontaire pour cette phase de démo — si le projet est
retenu par le client, la prochaine étape est de le découper en composants
séparés (`/components`, `/pages`) et de brancher un vrai backend
(agenda, paiement, base clients).

## À personnaliser avant de présenter au client

- Téléphone, e-mail et adresse exacte (actuellement des placeholders)
- Tarifs et durées des soins (indicatifs, à valider avec l'institut)
- Logo réel (un badge générique est utilisé pour l'instant)
- Trombinoscope de l'équipe (rôles génériques, pas de vrais noms)
- Photos réelles des soins / produits si le client peut les fournir

## Ce que cette version ne fait pas (à prévoir pour la V1 vendable)

- Aucun backend : la réservation, le panier et le formulaire de contact sont
  simulés côté client, rien n'est réellement enregistré ou envoyé.
- Pas de paiement en ligne réel (Stripe ou équivalent à intégrer).
- Pas de RGPD complet (mentions légales, politique de confidentialité,
  consentement cookies à ajouter avant mise en production).
