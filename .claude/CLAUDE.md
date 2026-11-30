# DFL (Drinks Food Life) — Next.js 14 Culture Publication

## Project Overview

Drinks Food Life is an open-source culture publication built with **Next.js 14**, **Prisma ORM**, **NextAuth v5**, and **Framer Motion** animations. The site features dynamic articles, a chatbot interface powered by RAG, image processing, and responsive design with Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **ORM**: Prisma v6 with PostgreSQL
- **Authentication**: NextAuth v5 (with Prisma adapter)
- **Styling**: Tailwind CSS + PostCSS
- **Animation**: Framer Motion
- **Data Visualization**: Recharts
- **3D Graphics**: Three.js
- **CSV Parsing**: PapaParse
- **Language**: TypeScript + JavaScript

## Key Architectural Decisions

### App Router (Not Pages Router)

This project uses Next.js 14's App Router. All routes live in `/app` with server components by default.

- Use `"use client"` at the top of files that need client interactivity
- Server components are preferred for data fetching and rendering
- Keep Client Components minimal and focused on interactivity

### Authentication with NextAuth v5

NextAuth v5 uses the Prisma adapter for session/user/account management.

- Auth callbacks are configured in `auth.ts` (or similar)
- Always verify session in Server Components: `await auth()` 
- Client-side auth checks use `useSession()` hook (requires `"use client"`)
- Credentials and OAuth providers can be mixed

### Prisma Database

The project uses Prisma for all database operations.

- Generate models from schema, never write raw SQL unless essential
- Always run migrations after schema changes: `npx prisma migrate dev`
- Use `prisma.extensions` for computed fields if needed
- Keep the `.env.local` file secure (never commit credentials)

### Animations with Framer Motion

UI animations use Framer Motion for smooth, performant effects.

- Use `motion.*` components (e.g., `motion.div`, `motion.button`)
- Prefer declarative animations over imperative state when possible
- Leverage `AnimatePresence` for mount/unmount animations
- Keep animation duration/timing consistent across the site

## Project Structure

```
dfl/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout (providers go here)
│   ├── page.tsx           # Homepage
│   ├── articles/          # Article dynamic routes
│   └── api/               # API routes
├── components/            # Reusable React components
├── lib/                   # Utilities, helpers, database clients
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── migrations/        # Migration history
├── public/                # Static assets (images, favicon, etc.)
├── styles/                # Global CSS (if any)
├── .env.local             # Environment variables (NEVER commit)
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
├── next.config.js         # Next.js configuration
└── package.json
```

## Development Workflow

### Running the Project

```bash
npm install
npm run dev
```

Opens the dev server at `http://localhost:3000`.

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

Uses ESLint with Next.js config.

### Database Migrations

After updating `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name describe_change
```

This creates a migration file and updates your local database.

### Prisma Studio (Visual Database Browser)

```bash
npx prisma studio
```

Opens an interactive browser for viewing/editing database records.

## Important Rules

### 1. Environment Variables

- Never commit `.env.local` or `.env` files with real credentials
- Use `.env.example` to document required variables
- Load environment variables early in server components using `process.env`
- For client-side environment variables, prefix with `NEXT_PUBLIC_` (these are exposed to the browser)

### 2. Database Operations

- Always use Prisma for all database queries (no raw SQL unless unavoidable)
- Keep database queries in Server Components or API routes, not in Client Components
- Use `await` with Prisma queries (they return promises)
- Handle database errors gracefully with try-catch blocks

### 3. Dynamic Routes and Articles

- Article pages likely live in `app/articles/[slug]` or similar
- Use Prisma to fetch article data based on the slug parameter
- Leverage Next.js ISR (Incremental Static Regeneration) with `revalidatePath()` for cached content

### 4. Authentication Checks

- In Server Components: `const session = await auth()`
- In Client Components: `const { data: session } = useSession()`
- Always check if session exists before accessing session.user
- Redirect unauthenticated users using `redirect()` from `next/navigation`

### 5. Image Optimization

- Use Next.js `Image` component from `next/image` for all images
- Avoid HTML `<img>` tags (they don't optimize automatically)
- Images should live in `/public` or be served from an external CDN
- Set width and height explicitly for best performance

### 6. Styling

- Use Tailwind CSS utility classes (avoid writing raw CSS)
- Global styles (if needed) go in `app/globals.css`
- Component-specific styles can use CSS modules or inline Tailwind classes
- Keep colors and spacing consistent with Tailwind's theme

### 7. TypeScript

- Always define types/interfaces for props, API responses, and database models
- Use Prisma's generated types: `import type { Article } from '@prisma/client'`
- Avoid `any` type; use `unknown` and narrow it instead

### 8. API Routes

- API routes live in `app/api/[route]/route.ts`
- Export handler functions: `export async function GET(request) { ... }`
- Use NextAuth session validation in protected routes
- Return JSON responses with appropriate status codes

### 9. Code Organization

- Keep components small and focused (single responsibility)
- Separate container/page components from presentational components
- Move reusable logic into utility functions in `/lib`
- Use barrel exports (`index.ts`) for cleaner imports

### 10. Git Workflow

- Never commit `.env.local`, `node_modules`, or `.next` build output
- Create feature branches for new work: `git checkout -b feature/article-filters`
- Keep commits atomic and descriptive
- Always push to remote before opening a PR

## Common Tasks

### Add a New Database Model

1. Update `prisma/schema.prisma` (add new model or fields)
2. Run `npx prisma migrate dev --name add_new_field`
3. Use generated Prisma types in your components

### Create a New Authenticated API Endpoint

```typescript
import { auth } from "@/auth";

export async function POST(request: Request) {
  const session = await auth();
  
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const data = await request.json();
  // Process authenticated request
  return Response.json({ success: true });
}
```

### Fetch Articles in a Server Component

```typescript
import { prisma } from "@/lib/prisma";

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    take: 20,
  });

  return (
    <div>
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  );
}
```

### Add a Framer Motion Animation

```typescript
"use client";

import { motion } from "framer-motion";

export function AnimatedHeader() {
  return (
    <motion.h1
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      Welcome to DFL
    </motion.h1>
  );
}
```

## Debugging

### Next.js Dev Server Issues

- Check `http://localhost:3000` in your browser
- Console errors appear both in the terminal and browser DevTools
- Use `console.log()` in Server Components (output goes to terminal)
- Use browser DevTools for Client Component debugging

### Database Connection Issues

- Verify `DATABASE_URL` in `.env.local` is correct
- Ensure PostgreSQL is running
- Run `npx prisma db push` to sync schema if migrations are broken

### Build Errors

- Run `npm run build` locally to catch errors before deployment
- Check for TypeScript errors: `npx tsc --noEmit`
- Clear `.next` folder if caching causes issues: `rm -rf .next`

## Resources

- [Next.js 14 Docs](https://nextjs.org/docs)
- [Prisma ORM](https://www.prisma.io/docs/)
- [NextAuth v5](https://authjs.dev/)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/docs)

## Notes for Future Work

- **Tech Debt**: Navbar implementation needs completion (burger menu, animations, styling)
- **Images**: Image-to-image conversion pipeline needs setup
- **MDX Articles**: Article rendering with MDX needs configuration
- **Dynamic Pages**: Database hydration for article pages requires Prisma schema finalization
- **Chatbot**: RAG-based chatbot interface (already has FAISS indices and articles data)

---

**Last Updated**: 2026-06-07  
**Maintained By**: adamaslan
