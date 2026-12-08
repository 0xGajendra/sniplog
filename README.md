# SnipLog

SnipLog collects errors and messages from Node.js and browser applications and shows them in a dashboard. React and Vite power the dashboard, Express serves the API, and MongoDB stores users, projects, and reports.

| Directory | Purpose | Production |
| --- | --- | --- |
| `apps/frontend` | Dashboard and Google sign-in | Vercel at https://sniplog.gajendra.tech |
| `apps/backend` | API, authentication, and notifications | Render at https://sniplog.onrender.com |
| `examples/express` | Local SDK consumer | Run locally |

## Local development

Use Node.js 22 or 24 and pnpm 10.28.0.

```sh
pnpm install --frozen-lockfile
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
pnpm dev:backend
```

Run `pnpm dev:frontend` in a second terminal and open http://localhost:4000. Use a local MongoDB server or a separate development database. In the backend environment, set `MONGODB_URI`, `JWT_SECRET`, and `ENCRYPTION_KEY` (32 bytes). Use the same development Google Web client ID for `GOOGLE_CLIENT_ID` on the backend and `VITE_GOOGLE_CLIENT_ID` on the frontend. Authorize `http://localhost:4000` in Google Cloud.

## Deploy this repository

The existing Vercel and Render projects can both connect to `0xGajendra/sniplog` and deploy `main`. Verify each service with a preview or staged deploy before switching production.

| Setting | Vercel | Render |
| --- | --- | --- |
| Root directory | `apps/frontend`, with files outside the root available during build | Repository root |
| Install / build | Workspace frozen install, then `pnpm build` from `apps/frontend` | `pnpm --filter sniplog-backend install --frozen-lockfile` |
| Output / start | `dist` | `pnpm --filter sniplog-backend start` |
| Health check | `/login` over HTTPS | `/api/health`, which should report `storage: "mongodb"` |

On Vercel set `VITE_API_URL=https://sniplog.onrender.com/api` and `VITE_GOOGLE_CLIENT_ID`. On Render set `NODE_ENV=production`, `FRONTEND_URL=https://sniplog.gajendra.tech`, and `GOOGLE_CLIENT_ID` to the same production Web client ID. Configure `MONGODB_URI` for the production database, `JWT_SECRET`, and a 32-byte `ENCRYPTION_KEY`. The backend env example also lists SMTP and Discord settings. Keep database credentials and secrets in Render. Vercel embeds the `VITE_*` values during the build.

In Google Auth Platform add `https://sniplog.gajendra.tech` to the production Web client’s **Authorized JavaScript origins**. SnipLog uses a popup and JavaScript callback, so the flow needs only a client ID and no redirect URI. After deploying both apps, sign in, refresh the dashboard, sign out, and send a test SDK event. For the API, also check that the login preflight allows the production frontend origin.

## API and SDK

Google sign-in posts an ID token to `POST /api/auth/google`. The dashboard sends an application bearer token to `GET /api/auth/me` and the routes under `/api/errors`, `/api/projects`, and project webhooks. The SDK sends a project bearer key to `POST /api/errors`. Invitation links use `/invite/:token` on the frontend and `/api/invites/:token` on the API.

Install the existing SDK with `npm install sniplog`. Create a project in the dashboard, then set `SNIPLOG_PROJECT_KEY` and optionally `SNIPLOG_API_URL` (default `http://localhost:3001/api/errors`) to run the workspace example with `pnpm --filter sniplog-express-example start`. The example installs the published SDK, and the SDK source is maintained in the [original SnipLog SDK repository](https://github.com/iKislay/sniplog).

## Where to make changes

- Commit and push frontend, backend, and deployment changes from the `0xGajendra/sniplog` checkout.
- Commit SDK source changes from a separate checkout of `iKislay/sniplog`. Push there if you have write access, or use a fork and submit a pull request. The `sniplog` npm package is released separately by its maintainer.
- To test an SDK change before a release, run `npm pack` in the SDK checkout and install its tarball in a disposable consumer. The monorepo example uses npm version `1.0.0`.
