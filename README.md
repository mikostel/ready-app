# Herschel Ready · 2031 app prototype

A clickable diegetic prototype of the Herschel app for the **Ready backpack**, a speculative 2031 concept from PRIN550 (USC IYA × Herschel Supply Co., Group 4). Not a real product.

> What you carry takes care of what's inside it.

**Live:** https://mikostel.github.io/ready-app/

## What's in it

- **Pairing:** find the bag, pick what you carry, three promises
- **Today:** the "Ready to go?" door check, on the move, walk-away alert, night charging
- **Bag:** pocket by pocket, including the shielded dark pocket and the Sling
- **Core:** Ready Core charge, health, thermal, coolest-first charge order, flying with it
- **You:** alert settings, privacy, repair and upgrades, user's manual, prototype moments

On desktop the app sits in a phone frame with a panel to jump between moments of the day. On a phone it runs full screen.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui (Radix, vaul), lucide-react, Motion. Builds to a single self-contained `index.html`.

```bash
npm install
npm run dev      # local dev server
npm run build    # typecheck + build to dist/
npm run lint
```

## CI/CD

`.github/workflows/ci.yml` lints, typechecks and builds every push and pull request. Pushes to `main` deploy to GitHub Pages.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
