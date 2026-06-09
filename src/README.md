# Source Structure

This Vite app uses a feature-first React structure.

```text
src/
  app/                 App shell, providers, routing, route constants
  features/            Product modules grouped by school workflow
    auth/
    dashboard/
    errors/
  lib/                 Infrastructure clients such as Firebase
  shared/              Reusable components, hooks, utilities, and types
  stores/              Global Zustand stores
  services/            Cross-feature data services
  index.css            Tailwind entry and global component classes
  main.tsx             Vite React entry point
```

Use `@/...` imports for source files. Add new school modules under `src/features/<module-name>` and keep truly reusable code under `src/shared`.
