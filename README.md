# Express-Mongo-Next Starter (MERN + Next.js App Router)

A production-grade, developer-first full-stack boilerplate engineered for modern SaaS applications. Built with **Express 5**, **MongoDB (Mongoose 9)**, and **Next.js 16 (App Router + Turbopack)**, featuring zero-compromise authentication, granular Role-Based Access Control (RBAC), hybrid storage, and developer-friendly UI primitives.

```bash
# Scaffold a new production project instantly
npx create-ishwor-menn my-app
```

---

## Architecture Overview

```mermaid
sequenceDiagram 
    autonumber
    actor User
    participant NextJS as Next.js 16 (Frontend)
    participant Edge as Edge Middleware
    participant Express as Express 5 (Backend)
    participant Storage as Storage (Local / Cloudinary)
    participant Mongo as MongoDB

    Note over User,NextJS: 1. Authentication (Credentials or OAuth)
    User->>NextJS: Submit Credentials or Sign in with Google/GitHub
    NextJS->>Express: POST /api/auth/login (or OAuth callback)
    Express->>Mongo: Validate user & record active session
    Express-->>NextJS: 200 OK + In-Memory Access Token + HTTP-Only Refresh Cookie

    Note over NextJS,Edge: 2. Edge Route Protection
    User->>NextJS: Navigate to /dashboard/*
    Edge->>Edge: Verify `hasSession` cookie
    alt Session Valid
        NextJS-->>User: Render Dashboard Shell & Navigation
    else Unauthenticated
        Edge-->>User: Redirect to /login?from=/dashboard
    end

    Note over NextJS,Storage: 3. Hybrid File Uploads & Profile Sync
    User->>NextJS: Drop avatar/media into `<FileDropzone />`
    NextJS->>Express: POST /api/uploads/avatar (Multipart with Progress)
    Express->>Storage: Stream file to Local Disk or Cloudinary CDN
    Express->>Mongo: Update user `avatarUrl` and delete previous asset
    Express-->>NextJS: 200 OK with resolved URL
    NextJS-->>User: Instant optimistic UI update across all components
```

---

## Key Features

### 1. Zero-Compromise Authentication & Sessions
* **Short-Lived Access Tokens (15m)** kept strictly in client JavaScript memory to eliminate local storage XSS vulnerabilities.
* **Long-Lived Refresh Tokens (7d)** in `HttpOnly`, `SameSite=Lax`, `Secure` cookies with automatic rotation and token reuse detection.
* **OAuth 2.0 Integration**: One-click Google and GitHub login with account linking/unlinking and lockout protection.
* **Device Session Auditing**: Inspect active browser logins with device type detection (Desktop, Mobile, Tablet), IP address, and remote revocation (`DELETE /api/auth/sessions/:id`).
* **Security-First Password Flow**: Bcrypt 72-byte truncation protection, zxcvbn password entropy strength meter, and anti-enumeration reset flows.

### 2. Hybrid File & Media Storage Engine
* **Dual-Provider Architecture**: Toggle effortlessly between zero-config **Local Disk** (`apps/backend/uploads/`) and **Cloudinary CDN** via `STORAGE_PROVIDER=local|cloudinary`.
* **Category-Specific Whitelists & Limits**:
  * **Avatars**: 5MB (PNG, JPEG, WebP, GIF)
  * **Images**: 10MB
  * **Videos**: 50MB (MP4, WebM, QuickTime)
  * **Documents**: 20MB (PDF)
* **Security & Cleanliness**: Collision-free UUID filenames, strict path traversal defense (`..` rejection), and automatic deletion of old assets when updating avatars.
* **Cross-Origin Static Serving**: Configured Helmet `Cross-Origin-Resource-Policy` so browsers render local media across development ports seamlessly.

### 3. Role-Based Access Control (RBAC) & Admin Console
* **Atomic Permissions**: Declarative permissions (`users:read`, `users:write`, `media:upload`, `media:delete`, `system:metrics`).
* **Server-Side Search & Multi-Filter**:
  * Real-time search across `name` and `email` using ReDoS-safe regex escaping.
  * Role filter (`All Roles`, `Admins`, `Members`) and account status filter (`Active`, `Deactivated`).
  * Instant debounced typing via `useDebounce(searchTerm, 350)` to prevent database load spikes.
* **Telemetry Dashboard**: Live server telemetry tracking active sessions, process uptime, Node version, and RAM RSS/Heap metrics.

### 4. Developer-Friendly UI Primitives
* **`<Pagination />` Component**:
  * Smart sliding window with responsive ellipses (`[1] ... [8] [9] [10] ... [20]`).
  * First / Last page quick jumps (`«` / `»`).
  * Configurable rows-per-page selector (`10`, `20`, `50`, `100`).
* **`<FileDropzone />` Component**:
  * Interactive drag-and-drop with drag-over glow, pre-flight client validation, real-time Axios upload progress (`0%` $\rightarrow$ `100%`), and instant local blob previews.
* **`<Modal />` Component**:
  * Accessible, focus-trapped dialogs with backdrop blur and `Escape` key listeners.

---

## Quick Start (3-Step Setup)

### 1. Install Dependencies
```bash
# Clone and install dependencies from the monorepo root:
pnpm install
```

### 2. Configure Environment Files
Copy the example environment configurations:

```bash
# Backend configuration
cp apps/backend/.env.example apps/backend/.env

# Frontend configuration
cp apps/frontend/.env.example apps/frontend/.env.local
```

> [!NOTE]
> The starter defaults to `STORAGE_PROVIDER=local` for zero-config file uploads without requiring any external cloud accounts. Ensure local MongoDB is running (`mongodb://localhost:27017/auth_db`) or provide an Atlas connection string in `apps/backend/.env`.

### 3. Run Development Servers
```bash
pnpm dev
```
* **Frontend App**: [http://localhost:3000](http://localhost:3000)
* **Backend API**: [http://localhost:5000](http://localhost:5000)
* **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## Monorepo Architecture & Directory Structure

```text
.
├── apps/
│   ├── backend/                     # Express 5 REST API (Port 5000)
│   │   ├── src/
│   │   │   ├── features/
│   │   │   │   ├── admin/           # Admin telemetry & user management
│   │   │   │   ├── auth/            # Authentication, sessions, & OAuth
│   │   │   │   └── storage/         # Local & Cloudinary storage engine
│   │   │   ├── middleware/          # Multer upload, auth, & permission guards
│   │   │   └── server.ts            # Graceful shutdown & database lifecycle
│   │   └── uploads/                 # Local uploaded media (.gitkeep preserved)
│   └── frontend/                    # Next.js 16 App Router (Port 3000)
│       └── src/
│           ├── app/                 # Next.js App Router routes & layouts
│           │   ├── (auth)/          # Clean authentication route groups
│           │   └── dashboard/       # Protected dashboard & admin console
│           ├── components/ui/       # FileDropzone, Pagination, Modal, Alerts
│           ├── context/             # AuthContext with real-time UI state sync
│           └── hooks/queries/       # TanStack React Query mutations & cache
├── packages/
│   ├── types/                       # Shared contracts, roles, permissions, & storage
│   └── validations/                 # Shared Zod schemas & byte-boundary limits
├── bin/                             # `create-ishwor-menn` CLI binary
├── turbo.json                       # Turborepo task orchestration & cache
├── pnpm-workspace.yaml              # Monorepo workspace configuration
├── docker-compose.yml               # Production multi-stage Docker deployment
└── package.json                     # Root monorepo scripts
```

---

## Monorepo Workspace Scripts

All workspace commands run directly from the root with Turborepo caching:

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts backend (`tsx watch`) and frontend (`next dev`) concurrently. |
| `pnpm dev:backend` | Starts only the Express API backend. |
| `pnpm dev:frontend` | Starts only the Next.js frontend. |
| `pnpm build` | Builds all packages (`@starter/types`, `@starter/validations`), backend (`tsc`), and frontend (`next build`). |
| `pnpm typecheck` | Runs TypeScript static verification (`tsc --noEmit`) across all 4 packages. |
| `pnpm lint` | Runs ESLint checks across workspace packages. |
| `pnpm test` | Runs the automated backend test suite with Node's native test runner (`node --test`). |
| `pnpm clean` | Cleans dist and cache artifacts across all apps and packages. |
| `pnpm admin:promote` | CLI script to promote any registered user to `admin` role directly from terminal. |
| `pnpm docker:build` | Builds and runs all 3 production containers (`backend`, `frontend`, `mongodb`) in background. |
| `pnpm docker:logs` | Streams live container logs. |
| `pnpm docker:down` | Stops all containers (preserves database data in volume). |

---

## Promoting Your First Administrator

To promote a user to administrator from your terminal:

```bash
# Promote by email
pnpm admin:promote admin@example.com
```

Alternatively, set `INITIAL_ADMIN_EMAIL=your-email@example.com` in `apps/backend/.env` before registering, and the account will automatically be assigned the `admin` role upon creation.

---

## Storage Configuration Guide

### 1. Local Storage (Default Zero-Config)
No external accounts or credentials required.
```env
# apps/backend/.env
STORAGE_PROVIDER=local
```
Assets are saved to `apps/backend/uploads/` and served with cache headers at `http://localhost:5000/uploads/...`.

### 2. Cloudinary CDN (Production Cloud)
Add your Cloudinary credentials to `apps/backend/.env`:
```env
STORAGE_PROVIDER=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Files stream directly through Cloudinary with automatic WebP/AVIF format optimization and responsive CDN delivery.

---

## Reusable Component Prototypes

### 1. Drag-and-Drop Dropzone (`<FileDropzone />`)
```tsx
import { FileDropzone } from "@/components/ui/file-dropzone";
import { uploadMediaApi, getAssetUrl } from "@/lib/api/upload.api";

export function MediaUploader() {
  return (
    <FileDropzone
      category="image"
      onUpload={async (file) => {
        const res = await uploadMediaApi(file, "media");
        return res.data;
      }}
      onSuccess={(result) => {
        console.log("Uploaded file URL:", getAssetUrl(result.url));
      }}
    />
  );
}
```

### 2. Enterprise Pagination (`<Pagination />`)
```tsx
import { Pagination } from "@/components/ui/pagination";

export function UserDirectory() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <Pagination
      currentPage={page}
      totalPages={data.pagination.totalPages}
      totalItems={data.pagination.total}
      pageSize={pageSize}
      pageSizeOptions={[10, 20, 50, 100]}
      onPageChange={setPage}
      onPageSizeChange={(newSize) => {
        setPageSize(newSize);
        setPage(1);
      }}
      isLoading={isFetching}
      itemLabel="users"
    />
  );
}
```

---

## Running with Docker (Production Containers)

You can spin up the full stack (Next.js standalone, Express production binary, and MongoDB) with Docker:

```bash
# 1. Build and start containers
pnpm docker:build

# 2. View live logs
pnpm docker:logs

# 3. Stop containers
pnpm docker:down
```

---

## Automated Test Suite

Run the high-speed native Node test suite (covers storage persistence, traversal security, ReDoS sanitization, and pagination algorithms):

```bash
pnpm --filter backend test
```

---

## License
MIT
