# Rootd Web

Frontend application for Rootd Research OS built with Next.js.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod
- **Theming**: next-themes (dark/light mode)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp .env.example .env.local
```

3. Update `.env.local` with your configuration

4. Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Project Structure

```
rootd-web/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Public auth routes
│   ├── (dashboard)/        # Protected app routes
│   │   └── [orgId]/        # Tenant context
│   └── layout.tsx          # Root layout
├── components/             # React components
│   ├── ui/                 # shadcn/ui primitives
│   ├── shared/             # App-wide shared components
│   ├── domains/            # Business-specific components
│   └── providers/          # Context providers
├── lib/                    # Utilities
│   ├── api.ts              # API client
│   └── hooks/              # Custom React hooks
└── types/                  # TypeScript definitions
```

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
