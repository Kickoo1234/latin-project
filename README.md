# React + TypeScript + Vite

## Site password (Vercel)

On Vercel, `middleware.ts` checks a password before it sends any page or file. Visitors get the browser's own sign-in prompt: any username (or none) and the site password. Without it they see a blank page. The browser remembers the password until it is fully closed.

- Set `SITE_PASSWORD` in Vercel → Project → Settings → Environment Variables, for Production and Preview. See `.env.example`. If it is unset, the deployed site stays closed.
- Changing `SITE_PASSWORD` makes everyone enter the new one.
- The password protects the deployed site only. If the GitHub repository is public, its contents can be read there.
- `npm run dev` and `npm run preview` do not run the middleware. To try it locally, copy `.env.example` to `.env.local`, fill it in, and run `vercel dev`.
- Real `.env*` files are git-ignored. Never commit a password.


This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
