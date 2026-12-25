# NestJS + React + Vite + Tailwind + Turbo (Google OAuth + Redis Sessions)

This repository is a **full-stack monorepo template** using **npm workspaces** and **Turborepo** to manage a React frontend and a NestJS backend in a single repository.

It is based on a minimal monorepo foundation, with **Google OAuth authentication and refresh/access-token sessions** pre-wired using Google Cloud OAuth credentials. The backend uses **Redis** for refresh-session storage and caching, and **PostgreSQL via NeonDB** with **Drizzle ORM** for persistent data.

This is a **template**, not a production-ready system.

---

## What This Template Is

This template provides:

* A correct, minimal **monorepo setup**
* Clear separation of frontend and backend concerns
* Centralized dependency management
* Coordinated development scripts
* **Google OAuth authentication across the frontend and backend**
* Access and refresh tokens for authenticated sessions
* Redis-backed refresh-session storage and user caching
* NestJS Swagger API documentation
* Orval-generated frontend API hooks
* Axios Auth Refresh for refreshing credentials and retrying requests
* React Query for server state and Zustand for client-side state
* A shared `@repo/shared-types` package so the frontend and backend can consume the same TypeScript types instead of duplicating them
* **PostgreSQL + NeonDB persistence** using **Drizzle ORM**

Authentication is included, but only to the extent required to:

* Sign users in with Google on the frontend
* Send the Google authentication credential to the backend
* Verify the Google identity on the backend
* Establish and maintain an authenticated session using backend-issued access and refresh tokens

Everything else remains intentionally unopinionated.

---

## What This Template Is *Not*

This template does **not** try to be a full application starter.

It does **not** include:

* User roles or permissions
* Auth-based authorization rules
* Deployment, Docker, or CI/CD

Those decisions are left to the user.

---

## Repository Structure

```text
.
├── apps/
│   ├── backend/          # NestJS backend (Google OAuth + tokens + Redis + PostgreSQL)
│   └── frontend/         # React + Vite + Tailwind (OAuth + generated API hooks)
├── packages/
│   └── shared-types/     # @repo/shared-types - shared TypeScript types for frontend/backend
│       └── src/
│           ├── types/    # Domain types (e.g. UserPayload, AuthRequest)
│           ├── hooks/    # Hook return/prop types (e.g. UseGoogleAuthHook)
│           └── index.ts  # Re-exports shared types
├── package.json          # Root workspace + Turbo configuration
├── package-lock.json     # Single lockfile for the entire monorepo
├── turbo.json            # Turbo task pipeline
└── README.md
```

### Key Structural Notes

* This **is a monorepo**
* Dependency management is centralized at the **root**
* Each app remains a **standalone project**
* Shared TypeScript types live in `packages/shared-types` and are consumed via `@repo/shared-types`
* New shared types should be added under `packages/shared-types/src`, organized into folders by kind and re-exported from `packages/shared-types/src/index.ts`
* The `packages/` folder is intentionally included so shared logic, schemas, or types can be introduced later without duplicating code across apps

---

## Tech Stack

### Backend (`apps/backend`)

* NestJS
* TypeScript
* Swagger / OpenAPI documentation (available at `http://localhost:3000/api` in development)
* PostgreSQL
* NeonDB
* Redis caching and refresh-session storage
* Google OAuth
* Access and refresh JWTs stored in authentication cookies
* Drizzle ORM

### Frontend (`apps/frontend`)

* React
* Vite
* TailwindCSS
* TypeScript
* Google OAuth
* Orval-generated API clients and React Query hooks
* React Query for server state
* Zustand for client-side state
* Axios with Axios Auth Refresh for token refresh and request retries

### Shared (`packages/shared-types`)

* TypeScript types shared between the frontend and backend, consumed as `@repo/shared-types`

### Tooling

* npm workspaces
* Turborepo

---

## Prerequisites

You need:

* Node.js (LTS recommended)
* npm (v7+ for workspaces)
* A Google Cloud project
* Google OAuth credentials
* A NeonDB account and PostgreSQL database
* Redis (local or hosted)

---

## Installation

From the **repository root**:

```bash
npm install
```

This installs dependencies for **all workspace packages** and generates a **single `package-lock.json`**.

Do not run `npm install` inside individual apps.

---

## Environment Variables

Use the linked example file for each application as the source of truth, and copy it to `.env` before starting that application.

### Backend

See the [backend environment example](apps/backend/.env.example), including Redis and authentication configuration.

```bash
cp apps/backend/.env.example apps/backend/.env
```

The backend requires a reachable Redis instance configured in its example file. Redis is used for cached user data as well as refresh-session records; refresh tokens are hashed before they are stored.

### Frontend

See the [frontend environment example](apps/frontend/.env.example):

```bash
cp apps/frontend/.env.example apps/frontend/.env
```

Because Vite exposes variables prefixed with `VITE_` to browser code, **never put the Google OAuth client secret in the frontend `.env` file**.

---

## Google OAuth Setup

Google authentication uses **OAuth 2.0 credentials from Google Cloud Console**.

Firebase is **not required** for authentication in this template.

### 1. Create or Select a Google Cloud Project

Open the [Google Cloud Console](https://console.cloud.google.com/) and create a new project or select an existing project.

---

### 2. Configure the OAuth Consent Screen

In Google Cloud Console:

1. Open **Google Auth Platform** / **OAuth consent screen**
2. Configure the application information
3. Select the appropriate audience for your application
4. Configure the scopes required by the application

For basic Google sign-in, the application generally needs access to the user's basic profile and email information.

If the application is in testing mode, make sure the Google accounts you intend to use are configured as test users.

---

### 3. Create OAuth Client Credentials

In Google Cloud Console, go to:

**Google Auth Platform → Clients**

Create an **OAuth 2.0 Client ID**.

For the React frontend, configure a **Web application** client.

Add the frontend origin used during local development to the authorized JavaScript origins:

```text
http://localhost:5173
```

If the application is deployed later, add the appropriate production origin as well.

> The exact Google Cloud Console navigation may change over time, but the application requires an OAuth 2.0 **Client ID** and **Client Secret**.

---

### 4. Configure the Credentials

Google provides:

* Client ID
* Client Secret

The **Client ID** is safe to use in the frontend and is also required by the backend.

The **Client Secret is confidential** and must only be available to the backend.

### Backend

Set the Google OAuth Client ID and confidential Client Secret in the [backend environment example](apps/backend/.env.example).

### Frontend

Set the Google OAuth Client ID in the [frontend environment example](apps/frontend/.env.example).

The same Google OAuth Client ID should be used in both applications.

---

## NeonDB PostgreSQL Setup

The backend uses **PostgreSQL hosted through NeonDB**.

### 1. Create a NeonDB Account

Create an account at [Neon](https://neon.tech/).

Create a new PostgreSQL project for the application.

---

### 2. Create or Select a Database

After creating the Neon project, select the PostgreSQL database associated with the project.

Neon provides a PostgreSQL connection string for the database.

It will generally look similar to:

```text
postgresql://username:password@host/database?sslmode=require
```

The exact connection string will be provided by Neon.

---

### 3. Add the Connection String to the Backend


Add the connection string provided by **your Neon project** to the backend `.env` file. See the [backend environment example](apps/backend/.env.example) for where to configure it.

---

## Drizzle ORM Setup

The backend uses [Drizzle ORM](https://orm.drizzle.team/) to define and manage the PostgreSQL schema. The schema is defined in [`apps/backend/src/schema.ts`](apps/backend/src/schema.ts), and Drizzle Kit is configured in [`apps/backend/src/config/drizzle.config.ts`](apps/backend/src/config/drizzle.config.ts).

### Generate and Apply Migrations

After making a schema change, open a terminal in the `apps/backend` directory and generate a migration:

```bash
npx drizzle-kit generate --config src/config/drizzle.config.ts
```

You can also use the backend's npm script:

```bash
npm run db:generate
```

After generating the migration, apply it to NeonDB from the same `apps/backend` directory:

```bash
npm run db:migrate
```

You can also run the migration command directly:

```bash
npx drizzle-kit migrate --config src/config/drizzle.config.ts
```

### Push Schema Changes Directly

For development, you can also push the current Drizzle schema directly to the database without generating migration files:

```bash
npm run db:push
```

This is useful when you are iterating on the schema locally and do not need to create migration files for each change.

For changes that should be tracked as migrations, use the `db:generate` followed by `db:migrate` workflow instead.

**Important:** `db:generate` creates the migration files but does not update NeonDB. `db:migrate` applies the generated migrations and pushes the schema changes to NeonDB. `db:push` applies the current schema directly without generating migration files.

---

### Initial Database Setup (Required)

After installing the workspace dependencies with `npm install`, configuring the backend environment variables, and setting up Redis and NeonDB, initialize the database schema before starting the development environment.

From the repository root, run:

```bash
cd apps/backend
npm run db:generate
npm run db:push
```

These commands generate the initial migration files and push the current Drizzle schema to NeonDB, creating the `users` table required by the authentication system.

**This step is required when setting up the template with a new database.** Without the `users` table, the backend will be unable to persist user data during Google OAuth authentication.

Once the database schema has been initialized successfully, return to the repository root:

```bash
cd ../..
```

You can then proceed to the Development section.

---

## Development

Start the entire development environment by running the following command from the **repository root**:

```bash
npm run dev
```

This uses Turborepo to orchestrate all development tasks concurrently:

* Build shared workspace dependencies before starting the consuming applications
* Start the NestJS backend in watch mode
* Start the Vite frontend with Hot Module Replacement (HMR)
* Start the TypeScript compiler in watch mode for `@repo/shared-types`
* Automatically recompile shared package source files when changes are detected
* Stream terminal output with workspace-specific prefixes

There is **no need to open separate terminals** for the frontend, backend, or shared package, or manually rebuild shared TypeScript files during development.

### Automatic Shared Package Recompilation

The `@repo/shared-types` package runs the TypeScript compiler in watch mode alongside the frontend and backend.

Whenever a source file is added, modified, or removed within `packages/shared-types/src/`, TypeScript detects the change and recompiles the package into its `dist/` directory as needed.

This is particularly useful when working with:

* Shared TypeScript types and interfaces
* Enums and constants
* Validation schemas
* Shared utility functions

New shared exports should still be re-exported from `packages/shared-types/src/index.ts` when appropriate.

The compiled output is automatically regenerated, so there is no need to manually run `npm run build` after modifying the shared package.

Generated build artifacts, including `dist/` directories and `*.tsbuildinfo` files, are excluded from version control through the root `.gitignore`.

### Expected Terminal Output

When running `npm run dev` from the repository root, you should see output similar to the following:

```text
• Packages in scope: @repo/shared-types, backend, frontend
• Running dev in 3 packages
• Remote caching disabled

@repo/shared-types:build: cache hit, replaying logs
@repo/shared-types:dev: tsc --watch --preserveWatchOutput
backend:dev: nest start --watch
frontend:dev: vite

@repo/shared-types:dev: Starting compilation in watch mode...
@repo/shared-types:dev: Found 0 errors. Watching for file changes.

frontend:dev: VITE ready
frontend:dev: Local: http://localhost:5173/

backend:dev: Starting compilation in watch mode...
backend:dev: Found 0 errors. Watching for file changes.
backend:dev: Nest application successfully started
```

When a shared package source file is modified, the TypeScript watcher will produce output similar to:

```text
@repo/shared-types:dev: File change detected. Starting incremental compilation...
@repo/shared-types:dev: Found 0 errors. Watching for file changes.
```

Each workspace's terminal output is prefixed with its package name and task, making it easier to identify which part of the monorepo is producing logs or reporting errors.

### Default Ports

| Application | URL |
|---|---|
| Backend (NestJS) | `http://localhost:3000` |
| Frontend (Vite) | `http://localhost:5173` |

Make sure the frontend URL matches the URL configured in the backend environment file and the Google OAuth client's authorized JavaScript origins.

If port `5173` is already occupied, Vite may automatically select another available port. Ensure that the backend and Google OAuth configurations match the actual frontend origin.

### Stopping the Development Environment

Press `Ctrl+C` in the terminal running Turborepo to stop all development processes.

### Production Builds

To generate production build artifacts for the monorepo, run the following command from the repository root:

```bash
npm run build
```

Turborepo manages the build order, ensuring that declared shared workspace dependencies are compiled before the applications that consume them.
---

## Authentication Flow

Google OAuth authenticates the user, and the backend establishes a session using an access token and a refresh token:

```text
┌─────────────┐
│   Browser   │
│ React/Vite  │
└──────┬──────┘
       │
       │ 1. Sign in with Google
       ▼
┌─────────────────┐
│  Google OAuth   │
└────────┬────────┘
         │
         │ 2. Google credential
         ▼
┌─────────────────┐
│ NestJS Backend  │
│                 │
│ Verify Google   │
│ identity        │
└────────┬────────┘
         │
         │ 3. Access + refresh tokens
         │    set in authentication cookies
         ▼
┌─────────────────┐
│ Authenticated   │
│ API requests    │
└────────┬────────┘
         │ access token expires
         │ Axios Auth Refresh requests new tokens
         ▼
┌─────────────────┐
│ Refresh session │
│ validated and   │
│ rotated in Redis│
└─────────────────┘
```

Google is responsible for authenticating the user.

The backend is responsible for:

* Verifying the Google authentication credential
* Establishing trust in the authenticated Google account
* Issuing access and refresh JWTs in authentication cookies
* Storing refresh-session data in Redis and rotating refresh tokens
* Authenticating API requests and revoking the session on sign-out

On the frontend, Axios Auth Refresh handles refresh-and-retry behavior, React Query manages server state, and Zustand manages client-side state. Orval generates typed API hooks from the backend API contract.

## API Documentation

In development, NestJS Swagger serves the OpenAPI documentation at:

```text
http://localhost:3000/api
```

The Swagger document builder in [`apps/backend/src/main.ts`](apps/backend/src/main.ts) currently uses the placeholder title **Backend API Documentation**. Update it to match your project's API; a TODO comment in the file marks where to make this change.

The OpenAPI JSON specification is available at:

```text
http://localhost:3000/api-json
```

It is the source contract for Orval API client generation.

The authentication routes in [`apps/backend/src/auth/auth.controller.ts`](apps/backend/src/auth/auth.controller.ts) are excluded from the Swagger/OpenAPI document with `@ApiExcludeController()`. This prevents Orval from generating frontend API files for those routes because the existing authentication hooks and setup are already configured to handle them directly. The Swagger exclusion is limited to the auth controller, so future endpoints will be included in Orval generation; document them with NestJS Swagger decorators. [`auth.controller.ts`](apps/backend/src/auth/auth.controller.ts) includes examples using response, unauthorized, not-found, and DTO schemas that you can use for new endpoints.

## API Client Generation with Orval

The frontend uses Orval to generate type-safe API clients, request and response models, query keys, and TanStack React Query hooks from the NestJS Swagger/OpenAPI specification.

Generated API clients use a custom Axios mutator that delegates requests to the application's centralized Axios instance. This lets generated requests share the app's authentication cookies, response interceptors, and automatic refresh-and-retry behavior.

### Generating API Clients

Start the backend in development mode and confirm the OpenAPI JSON specification is accessible at `http://localhost:3000/api-json`. In a separate terminal, navigate to the frontend package and run the generation script:

```bash
cd apps/frontend
npm run generate:api
```

Orval reads the backend specification using [`apps/frontend/orval.config.ts`](apps/frontend/orval.config.ts) and generates TypeScript API files under `apps/frontend/src/api/generated/`.

Generated endpoints should be grouped by their Swagger controller tags. Generated files may contain lengthy type definitions, request functions, query and mutation options, and React Query hooks. In Visual Studio Code, open a generated endpoint file and use **Go to Symbol in Editor** (`Ctrl+Shift+O` on Windows/Linux or `Cmd+Shift+O` on macOS), then search for `use` to locate generated hooks.

### Using and Regenerating Hooks

Generated hooks can be used directly in React components or wrapped in application-specific custom hooks. Keep application behavior such as cache invalidation, validation, notifications, and other side effects in those custom hooks; Orval should own the generated request definitions and React Query integration.

Regenerate the clients whenever the backend API contract changes, including when endpoints, paths, HTTP methods, request or response schemas, or parameters change. Do not manually edit generated files; regenerate them from the OpenAPI contract instead.

From `apps/frontend`, verify the frontend build:

```bash
npm run build
```

Commit generated files alongside the corresponding backend API changes so frontend clients remain synchronized with the API contract.

### Production Considerations

API client generation is a development-time operation. The localhost URL in the Orval configuration is used only to retrieve the OpenAPI specification during generation. At runtime, generated clients use the centralized Axios instance, which reads the backend URL from `VITE_BACKEND_URL`.

Committed generated files let production builds run without access to the local backend, Swagger documentation, or the Orval generation process.

---

## Environment Variable Security

Do **not** commit local `.env` files.

The repository should contain:

```text
.env.example
```

while local secrets should remain in:

```text
.env
```

Make sure `.gitignore` excludes local environment files.

### OAuth Client ID vs Client Secret

The Google OAuth **Client ID is not considered a secret** and is expected to be used by the browser.

The **Client Secret is confidential** and should only be available to the backend.

The NeonDB connection string should also be treated as confidential because it contains database credentials.

---

## App Independence

Even with authentication included:

* Frontend and backend are **not tightly coupled**
* They can be deployed independently
* Shared packages are optional and can evolve as the project grows
* API communication remains explicit

Authentication establishes **trust**, not architectural dependency.
