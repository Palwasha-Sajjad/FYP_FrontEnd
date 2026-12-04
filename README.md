# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## StackBlitz updates

Open https://stackblitz.com/github/Palwasha-Sajjad/FYP_FrontEnd once, install dependencies, and run `npm run dev:demo -- --host 0.0.0.0 --port 5174`.
In a second terminal in the same workspace, run `npm run sync` after GitHub changes. Use `npm run sync:check` to preview pending updates without writing files.
The script downloads only changed tracked application files, checks Git blob hashes, and stops on conflicting local edits. It does not touch node_modules, environment files or browser local storage. Public GitHub API access is required; network errors/rate limits stop synchronization. This is a one-way source update, not a Git client. Restart Vite if configuration changes; install dependencies if the dependency manifest changes.
