# Team Task Manager – React & TypeScript Frontend

A modern, high-performance, minimal SaaS task management frontend application built with **React 18+**, **TypeScript**, **Vite**, **Tailwind CSS**, **TanStack Query (React Query)**, **Zustand**, and **Radix UI (shadcn/ui design patterns)**.

This frontend integrates with the **Spring Boot 3.4 REST API backend** located in `../TT`.

---

## 1. Features & Architecture Highlights

- **Linear / Notion Inspired UI**: Minimalist aesthetics, clean typography, subtle borders, high information density, and purposeful micro-interactions.
- **Kanban Board with Drag & Drop (`@dnd-kit`)**: Drag task cards between `To Do`, `In Progress`, and `Done` columns with **optimistic UI updates** and automatic rollback on network failure.
- **Resizable Desktop Panels (`react-resizable-panels`)**: Drag-to-resize navigation sidebar with persistent layout states.
- **Light & Dark Theme Engine**: Complete Light, Dark, and System mode preference synchronization with zero Flash of Unstyled Content (FOUC).
- **Silent JWT Refresh Interceptor**: Centralized Axios interceptor automatically detects `401 Unauthorized`, queues in-flight requests, calls `/api/v1/auth/refresh`, and seamlessly retries without interrupting user workflows.
- **Role-Based Access Control (RBAC)**: Distinct visibility and capabilities for `ADMIN` (user management, global project oversight, archiving, member assignment) and `USER` (scoped projects, personal tasks, comments).
- **Real-Time Visual Analytics (Recharts)**: Interactive task status distribution pie charts, project performance stacked bar charts, and personal workload counters.
- **Task Discussions & Audit Timeline**: Integrated task drawer with real-time comment threads and an immutable audit log tracking every status change, assignment, and update.
- **Client-Side Validation (React Hook Form + Zod)**: Immediate feedback on blur and submit with server-side validation error mapping.

---

## 2. Technology Stack

| Category | Technology | Version |
|---|---|---|
| **Core Framework** | React + TypeScript | 18+ / 19+ |
| **Build Tool & Dev Server** | Vite | 6.x |
| **Server State & Caching** | TanStack Query (React Query) | 5.x |
| **Global Client State** | Zustand (with localStorage persistence) | 5.x |
| **Routing** | React Router DOM | 7.x |
| **Styling** | Tailwind CSS + `@tailwindcss/postcss` | 4.x |
| **UI Primitives** | Radix UI (`dialog`, `dropdown-menu`, `tabs`, `separator`, `label`, etc.) | Latest |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Latest |
| **Resizable Panels** | `react-resizable-panels` | 4.x |
| **Charts & Visualizations** | Recharts | 3.x |
| **Icons** | Lucide React | Latest |
| **Notifications & Toasts** | Sonner | Latest |
| **Form Management** | React Hook Form + Zod (`@hookform/resolvers`) | Latest |
| **Unit Testing** | Vitest | 5.x |

---

## 3. Project Directory Structure

```text
team-task-manager-frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx                     # Top-level QueryClient, Theme, and Toaster providers
│   │   └── router.tsx                  # Public, Protected, and Admin route definitions
│   ├── components/
│   │   ├── common/
│   │   │   └── ThemeToggle.tsx         # Light / Dark / System theme switcher
│   │   ├── layout/
│   │   │   ├── AppShell.tsx            # Main application layout with resizable sidebar
│   │   │   ├── Header.tsx              # Top bar with user badge and theme controls
│   │   │   └── Sidebar.tsx             # Collapsible navigation drawer
│   │   └── ui/                         # Reusable Radix UI & Tailwind component primitives
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── card.tsx
│   │       ├── badge.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── tabs.tsx
│   │       ├── separator.tsx
│   │       └── skeleton.tsx
│   ├── features/
│   │   ├── auth/                       # Login, Register, API client, Zod schemas
│   │   ├── dashboard/                  # Metric cards, Recharts pie/bar charts, Project summary
│   │   ├── projects/                   # Project listing, Create/Edit modal, Members modal, Workspace
│   │   ├── tasks/                      # Kanban Board (@dnd-kit), Task cards, Form modal, Detail modal
│   │   ├── comments/                   # Task discussion comments API & components
│   │   ├── activity/                   # Chronological audit timeline API & components
│   │   └── users/                      # Admin user directory, Role & Status toggles, Profile page
│   ├── lib/
│   │   ├── axios.ts                    # Axios instance with auth & refresh token interceptors
│   │   ├── query-client.ts             # TanStack Query defaults and cache policies
│   │   └── utils.ts                    # cn() helper, date formatters (formatDate, formatDateTime)
│   ├── stores/
│   │   ├── authStore.ts                # Zustand auth session store (accessToken, refreshToken, user)
│   │   └── themeStore.ts               # Zustand theme store (light/dark/system)
│   ├── tests/                          # Vitest unit test suites
│   ├── types/                          # Shared API response and error models
│   ├── index.css                       # CSS variables and theme definitions
│   └── main.tsx                        # React application entry point
├── .env.example
├── .env
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 4. Getting Started

### Prerequisites
- **Node.js**: `v20.x` or higher (verified on `v26.13.0`).
- **Backend API**: The Spring Boot backend in `../TT` must be running on `http://localhost:8080`.

### 1. Installation
In your terminal, navigate to the frontend directory and install dependencies:

```bash
cd C:\Workspace\Java\Projects\team-task-manager-frontend
npm install
```

### 2. Environment Configuration
The application reads the backend URL from `.env`:

```properties
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

*(Copied automatically from `.env.example`)*

### 3. Starting the Development Server
Run the Vite development server:

```bash
npm run dev
```

Open your browser at **[http://localhost:5173](http://localhost:5173)**.

---

## 5. First-Time Walkthrough & Testing

1. **Sign In**:
   - Navigate to `http://localhost:5173/login`.
   - Log in using your seeded backend administrator credentials:
     - **Email**: `admin@taskmanager.com`
     - **Password**: `Admin@SecurePass123!`
2. **Dashboard (`/dashboard`)**:
   - Inspect real-time KPI metric cards (Total Tasks, In Progress, Completed, Overdue).
   - View the Task Distribution Pie Chart and Project Breakdown Bar Chart.
3. **Projects (`/projects`)**:
   - Click **New Project** to create a project workspace with dates and description.
   - Click **Members** on any project to add or remove team members (Admin only).
   - Click any project card to open its dedicated workspace.
4. **Kanban Board (`/projects/:id`)**:
   - Drag and drop tasks between **To Do**, **In Progress**, and **Done** columns.
   - Click on any task card to open the **Task Detail Modal** where you can view full metadata, write comments, and inspect the chronological audit history.
5. **Theme Switching**:
   - Click the Sun/Moon/Laptop icon in the top header to seamlessly switch between **Light Mode**, **Dark Mode**, and **System Mode**.
6. **User Management (`/admin/users`)**:
   - Admins can view all registered users, promote/demote roles (`USER` ⇄ `ADMIN`), and activate or deactivate accounts.

---

## 6. Running Automated Tests & Production Build

### Running Unit Tests
Execute the Vitest test suite:
```bash
npm test
```

### Creating Production Build
Generate an optimized production distribution bundle:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```
