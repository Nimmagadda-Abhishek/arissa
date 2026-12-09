# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Firebase Authentication

1. Register a web app in the Firebase project for this storefront.
2. Copy '.env.example' to '.env.local' and fill in the four fields from the web app configuration. Restart Vite after changing these values.
3. In Firebase Authentication > Sign-in method, enable Email/Password and Google.
4. Under Authentication > Settings > Authorized domains, add the storefront domain. Add localhost if testing Google sign-in locally and it is not already listed.

Only the Firebase web app configuration belongs in these variables. Do not put service account credentials or private keys in client-side environment variables.

### Customer session API

After Firebase signs in or restores a customer, the storefront sends the current Firebase ID token to the backend at POST /api/v1/auth/session. The local development default is http://localhost:5000. Set VITE_API_BASE_URL to the deployed API origin for a separate backend, then rebuild the frontend. The production default uses the storefront origin.

The standalone customer entry points are /login and /signup. The header Account button also offers the same Firebase flows.
