# Architecture Template — Full-Stack Feature-Based App

> Template générique d'architecture full-stack.
> À copier et adapter pour n'importe quelle application qui suit ces conventions.
> Remplacer `[app-name]` par le nom du projet et `[feature]` par chaque feature métier.

---

## Table des matières

1. [Philosophie générale](#1-philosophie-générale)
2. [Structure racine du monorepo](#2-structure-racine-du-monorepo)
3. [Frontend — Feature-Sliced Design](#3-frontend--feature-sliced-design)
   - [Stack technique](#31-stack-technique)
   - [Arborescence type](#32-arborescence-type)
   - [Anatomie d'une feature](#33-anatomie-dune-feature)
   - [Patterns](#34-patterns)
   - [Conventions de nommage](#35-conventions-de-nommage)
4. [Backend — Architecture Hexagonale par Feature](#4-backend--architecture-hexagonale-par-feature)
   - [Stack technique](#41-stack-technique)
   - [Arborescence type](#42-arborescence-type)
   - [Anatomie d'une feature](#43-anatomie-dune-feature)
   - [Patterns](#44-patterns)
   - [Conventions de nommage](#45-conventions-de-nommage)
   - [Schéma Prisma](#46-schéma-prisma)
5. [Communication Frontend ↔ Backend](#5-communication-frontend--backend)
6. [Checklist pour ajouter une nouvelle feature](#6-checklist-pour-ajouter-une-nouvelle-feature)

---

## 1. Philosophie générale

| Principe | Frontend | Backend |
|----------|----------|---------|
| Organisation | Feature-Sliced Design (FSD) | Hexagonal Architecture (Ports & Adapters) |
| Granularité | Une feature = un dossier vertical autonome | Une feature = un module NestJS auto-contenu |
| Communication | Via Context/Providers (intra-app) + REST (vers API) | Via Domain Events (cross-feature) + Use Cases (intra-feature) |
| Contrat API | Interface TypeScript + classe HTTP | DTO request/response + Controller |
| Validation | Zod (formulaires frontend) | class-validator (DTOs backend) |
| Couplage | Faible — les features ne s'importent pas directement | Faible — les features communiquent via events ou exports de module |

**Règle d'or** : une feature ne doit jamais importer directement depuis une autre feature. Elle passe par les exports publics (`index.ts`) côté frontend, et par les tokens DI ou les events côté backend.

---

## 2. Structure racine du monorepo

```
[app-name]/
├── frontend/              # Application React (SPA)
├── backend/               # API NestJS
├── specs/                 # Spécifications fonctionnelles par feature
│   └── [feature]/
│       ├── spec.md
│       ├── data-model.md
│       └── tasks.md
├── test/                  # Tests d'acceptance cross-feature
│   └── acceptance/
├── ARCHITECTURE.md        # Ce fichier
├── PLAN.md
└── README.md
```

---

## 3. Frontend — Feature-Sliced Design

### 3.1 Stack technique

| Catégorie | Choix recommandé |
|-----------|-----------------|
| Framework UI | React 19 |
| Build | Vite |
| Routing | React Router v7 |
| Formulaires | react-hook-form + zod |
| HTTP | Axios |
| UI primitives | Shadcn UI (Radix UI + Tailwind) |
| Styles | Tailwind CSS v4 |
| Icônes | lucide-react |
| Language | TypeScript 5 |

---

### 3.2 Arborescence type

```
frontend/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── components.json            # Config Shadcn UI
│
└── src/
    ├── main.tsx               # Point d'entrée — monte le router
    ├── App.tsx                # Racine — compose les providers globaux
    ├── index.css              # Variables CSS globales + Tailwind base
    │
    ├── app/
    │   ├── api.ts             # Instance Axios singleton (intercepteurs auth)
    │   └── router.tsx         # Définition centralisée de toutes les routes
    │
    ├── lib/
    │   └── utils.ts           # Helpers globaux (cn = clsx + tailwind-merge)
    │
    ├── common/
    │   ├── components/        # Composants partagés non-liés à une feature
    │   └── utils/             # Fonctions utilitaires partagées
    │
    ├── components/
    │   └── ui/                # Primitives Shadcn UI (générées — ne pas modifier)
    │       ├── button.tsx
    │       ├── input.tsx
    │       ├── dialog.tsx
    │       └── ...
    │
    ├── hooks/                 # Hooks globaux (ex: use-mobile.ts)
    │
    └── features/
        ├── auth/              # Feature d'authentification
        ├── layout/            # Layout principal de l'app
        ├── [feature-a]/       # Feature métier A
        ├── [feature-b]/       # Feature métier B
        └── ...
```

---

### 3.3 Anatomie d'une feature

Chaque feature suit **exactement** cette structure de dossiers :

```
features/[feature]/
├── index.ts                        # ← OBLIGATOIRE : API publique du module
├── types.ts                        # ← OBLIGATOIRE : interfaces du modèle de domaine
│
├── schema.ts                       # Schéma Zod plat (si un seul formulaire)
├── schemas/                        # Ou sous-dossier si plusieurs formulaires
│   ├── [feature]-create.schema.ts
│   └── [feature]-update.schema.ts
│
├── api/
│   ├── [feature]-api.interface.ts  # Interface TypeScript (contrat)
│   └── [feature]-api.http.ts       # Classe Http[Feature]Api (implémentation Axios)
│
├── components/                     # Composants scoped à la feature
│   ├── [Feature]Card.tsx
│   ├── [Feature]List.tsx
│   ├── [Feature]CreationDialog.tsx
│   └── index.ts                    # Re-exports des composants publics
│
├── pages/                          # Composants de page (niveau route)
│   ├── [Feature]ListPage.tsx
│   └── [Feature]DetailPage.tsx
│
└── providers/
    ├── [feature]-api-provider.tsx  # Injecte l'instance API via Context
    ├── [feature]s-provider.tsx     # État liste + CRUD
    └── [feature]-detail-provider.tsx  # État détail (si nécessaire)
```

#### `index.ts` — exports publics

```typescript
// features/[feature]/index.ts
export type { [Feature], [Feature]Summary } from './types';
export { [Feature]ListPage } from './pages/[Feature]ListPage';
export { [Feature]DetailPage } from './pages/[Feature]DetailPage';
export { [Feature]ApiProvider, use[Feature]Api } from './providers/[feature]-api-provider';
export { [Feature]sProvider, use[Feature]s } from './providers/[feature]s-provider';
```

#### `types.ts` — modèle de domaine frontend

```typescript
// features/[feature]/types.ts

// Le modèle tel qu'utilisé dans l'UI (pas le DTO brut de l'API)
export interface [Feature] {
  id: string;
  // ... propriétés métier
  createdAt: string;
}
```

#### `api/[feature]-api.interface.ts`

```typescript
// features/[feature]/api/[feature]-api.interface.ts
import type { [Feature] } from '../types';

export interface [Feature]Api {
  list(): Promise<[Feature][]>;
  getById(id: string): Promise<[Feature]>;
  create(data: Create[Feature]Dto): Promise<[Feature]>;
  update(id: string, data: Update[Feature]Dto): Promise<[Feature]>;
  delete(id: string): Promise<void>;
}
```

#### `api/[feature]-api.http.ts`

```typescript
// features/[feature]/api/[feature]-api.http.ts
import api from '@/app/api';
import type { AxiosInstance } from 'axios';
import type { [Feature]Api } from './[feature]-api.interface';
import type { [Feature] } from '../types';

// DTOs internes — ne pas exporter
interface [Feature]Dto {
  id: string;
  // ... champs tels que renvoyés par l'API
  createdAt: string;
}

// Mapper DTO → Model (privé au fichier)
function dtoToModel(dto: [Feature]Dto): [Feature] {
  return {
    id: dto.id,
    // ... mapping
    createdAt: dto.createdAt,
  };
}

export class Http[Feature]Api implements [Feature]Api {
  private http: AxiosInstance;

  constructor(http?: AxiosInstance) {
    this.http = http ?? api;
  }

  async list(): Promise<[Feature][]> {
    const res = await this.http.get<{ items: [Feature]Dto[] }>('/[feature]s');
    return res.data.items.map(dtoToModel);
  }

  async getById(id: string): Promise<[Feature]> {
    const res = await this.http.get<[Feature]Dto>(`/[feature]s/${id}`);
    return dtoToModel(res.data);
  }

  async create(data: Create[Feature]Dto): Promise<[Feature]> {
    const res = await this.http.post<[Feature]Dto>('/[feature]s', data);
    return dtoToModel(res.data);
  }

  async update(id: string, data: Update[Feature]Dto): Promise<[Feature]> {
    const res = await this.http.patch<[Feature]Dto>(`/[feature]s/${id}`, data);
    return dtoToModel(res.data);
  }

  async delete(id: string): Promise<void> {
    await this.http.delete(`/[feature]s/${id}`);
  }
}
```

#### `providers/[feature]-api-provider.tsx`

```typescript
// features/[feature]/providers/[feature]-api-provider.tsx
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Http[Feature]Api } from '../api/[feature]-api.http';
import type { [Feature]Api } from '../api/[feature]-api.interface';

const [Feature]ApiContext = createContext<[Feature]Api | null>(null);

export function [Feature]ApiProvider({ children }: { children: ReactNode }) {
  const api = useMemo(() => new Http[Feature]Api(), []);
  return (
    <[Feature]ApiContext.Provider value={api}>
      {children}
    </[Feature]ApiContext.Provider>
  );
}

export function use[Feature]Api(): [Feature]Api {
  const ctx = useContext([Feature]ApiContext);
  if (!ctx) throw new Error('use[Feature]Api must be used inside [Feature]ApiProvider');
  return ctx;
}
```

#### `providers/[feature]s-provider.tsx`

```typescript
// features/[feature]/providers/[feature]s-provider.tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { use[Feature]Api } from './[feature]-api-provider';
import type { [Feature] } from '../types';

interface [Feature]sContextValue {
  items: [Feature][];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (data: Create[Feature]Dto) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const [Feature]sContext = createContext<[Feature]sContextValue | null>(null);

export function [Feature]sProvider({ children }: { children: ReactNode }) {
  const api = use[Feature]Api();
  const [items, setItems] = useState<[Feature][]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setIsLoading(true);
    try {
      const data = await api.list();
      setItems(data);
    } catch {
      setError('Failed to load');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const create = async (data: Create[Feature]Dto) => {
    const item = await api.create(data);
    setItems((prev) => [...prev, item]);
  };

  const remove = async (id: string) => {
    await api.delete(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <[Feature]sContext.Provider value={{ items, isLoading, error, refresh, create, remove }}>
      {children}
    </[Feature]sContext.Provider>
  );
}

export function use[Feature]s(): [Feature]sContextValue {
  const ctx = useContext([Feature]sContext);
  if (!ctx) throw new Error('use[Feature]s must be used inside [Feature]sProvider');
  return ctx;
}
```

#### `schema.ts` — validation de formulaire

```typescript
// features/[feature]/schema.ts
import { z } from 'zod';

export const [feature]CreateSchema = z.object({
  title: z.string().min(1, 'Requis'),
  // ... autres champs
});

export type [Feature]CreateFormData = z.infer<typeof [feature]CreateSchema>;
```

---

### 3.4 Patterns

#### A — Instance Axios avec intercepteurs d'auth

```typescript
// app/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
});

// Injection automatique du JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirection sur 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

#### B — Routing React Router v7

```typescript
// app/router.tsx
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/features/layout';
import { requireAuth, requireGuest } from '@/features/auth/utils/auth-guards';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    loader: requireAuth,
    children: [
      { index: true, lazy: () => import('@/features/home/pages/HomePage') },
      { path: '[feature]s', lazy: () => import('@/features/[feature]/pages/[Feature]ListPage') },
      { path: '[feature]s/:id', lazy: () => import('@/features/[feature]/pages/[Feature]DetailPage') },
    ],
  },
  {
    path: '/login',
    loader: requireGuest,
    lazy: () => import('@/features/auth/pages/LoginPage'),
  },
]);
```

#### C — Providers composés dans App.tsx

```typescript
// App.tsx
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/features/auth';
import { [Feature]ApiProvider } from '@/features/[feature]';
import { router } from '@/app/router';

export default function App() {
  return (
    <AuthProvider>
      <[Feature]ApiProvider>
        <RouterProvider router={router} />
      </[Feature]ApiProvider>
    </AuthProvider>
  );
}
```

---

### 3.5 Conventions de nommage

| Catégorie | Convention | Exemple |
|-----------|-----------|---------|
| Pages | `PascalCase` + `Page` | `[Feature]ListPage.tsx` |
| Providers | `PascalCase` + `Provider` | `[Feature]ApiProvider` |
| Fichiers providers | `kebab-case-provider.tsx` | `[feature]-api-provider.tsx` |
| Interface API | `[feature]-api.interface.ts` | `quiz-api.interface.ts` |
| Impl HTTP | `[feature]-api.http.ts` | `quiz-api.http.ts` |
| Classe HTTP | `Http[Feature]Api` | `HttpQuizApi` |
| Hooks de providers | `use[Feature]()` / `use[Feature]Api()` | `useQuizzes()`, `useQuizApi()` |
| Fichiers de schémas | `[feature]-[action].schema.ts` | `quiz-create.schema.ts` |
| Types domaine | `types.ts` à la racine | — |
| Index publics | `index.ts` à la racine | — |
| Composants | `PascalCase.tsx` | `[Feature]Card.tsx` |
| Primitives Shadcn | `kebab-case.tsx` dans `ui/` | `dropdown-menu.tsx` |

---

## 4. Backend — Architecture Hexagonale par Feature

### 4.1 Stack technique

| Catégorie | Choix recommandé |
|-----------|-----------------|
| Framework | NestJS 11 |
| ORM | Prisma 6 |
| Base de données | PostgreSQL (prod) / SQLite (dev/test) |
| Auth | Passport JWT + bcrypt |
| Validation | class-validator + class-transformer |
| Domain Events | @nestjs/event-emitter (EventEmitter2) |
| Queue (optionnel) | Bull (@nestjs/bull) |
| Language | TypeScript 5 |

---

### 4.2 Arborescence type

```
backend/
├── package.json
├── nest-cli.json
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── app.controller.ts
    │
    ├── common/
    │   ├── prisma.service.ts
    │   ├── filters/
    │   │   └── domain-exception.filter.ts
    │   ├── guards/
    │   │   └── jwt.guard.ts
    │   ├── interceptors/
    │   │   └── array-wrap.interceptor.ts
    │   └── strategies/
    │       └── jwt.strategy.ts
    │
    ├── config/
    │   └── *.ts
    │
    ├── jobs/
    │   └── [job].worker.ts
    │
    └── features/
        ├── ai/
        ├── auth/
        ├── [feature-a]/
        ├── [feature-b]/
        └── ...
```

---

### 4.3 Anatomie d'une feature

Chaque feature backend suit **exactement** cette structure à 3 couches :

```
features/[feature]/
├── [feature].module.ts
├── [feature].controller.ts
│
├── dto/
│   ├── requests/
│   │   ├── create-[feature].dto.ts
│   │   └── update-[feature].dto.ts
│   └── responses/
│       ├── [feature].response.dto.ts
│       └── [feature]-list.response.dto.ts
│
├── domain/                         # 0 dépendance externe
│   ├── [feature].entity.ts
│   ├── errors/
│   │   └── [feature].errors.ts
│   ├── events/
│   │   └── [feature]-created.event.ts
│   └── ports/
│       ├── i-[feature]-repository.ts
│       └── tokens.ts
│
├── application/                    # Dépend uniquement du domaine
│   ├── use-cases/
│   │   ├── create-[feature].usecase.ts
│   │   ├── get-[feature]-by-id.usecase.ts
│   │   ├── list-[feature]s.usecase.ts
│   │   ├── update-[feature].usecase.ts
│   │   └── delete-[feature].usecase.ts
│   └── handlers/
│       └── [other-event].handler.ts
│
└── infrastructure/                 # Implémente le domaine
    ├── prisma-[feature].repository.ts
    └── mappers/
        └── [feature].mapper.ts
```

#### `[feature].module.ts`

```typescript
import { Module } from '@nestjs/common';
import { [Feature]Controller } from './[feature].controller';
import { [FEATURE]_REPOSITORY } from './domain/ports/tokens';
import { Prisma[Feature]Repository } from './infrastructure/prisma-[feature].repository';
import { Create[Feature]UseCase } from './application/use-cases/create-[feature].usecase';
import { List[Feature]sUseCase } from './application/use-cases/list-[feature]s.usecase';
import { Get[Feature]ByIdUseCase } from './application/use-cases/get-[feature]-by-id.usecase';
import { Update[Feature]UseCase } from './application/use-cases/update-[feature].usecase';
import { Delete[Feature]UseCase } from './application/use-cases/delete-[feature].usecase';

@Module({
  controllers: [[Feature]Controller],
  providers: [
    { provide: [FEATURE]_REPOSITORY, useClass: Prisma[Feature]Repository },
    Create[Feature]UseCase,
    List[Feature]sUseCase,
    Get[Feature]ByIdUseCase,
    Update[Feature]UseCase,
    Delete[Feature]UseCase,
  ],
  exports: [Create[Feature]UseCase, List[Feature]sUseCase],
})
export class [Feature]Module {}
```

#### `domain/ports/tokens.ts`

```typescript
export const [FEATURE]_REPOSITORY = '[FEATURE]_REPOSITORY';
```

#### `domain/ports/i-[feature]-repository.ts`

```typescript
import type { [Feature] } from '../[feature].entity';

export interface I[Feature]Repository {
  findAll(filter?: { userId?: string }): Promise<[Feature][]>;
  findById(id: string): Promise<[Feature] | null>;
  save(entity: [Feature]): Promise<void>;
  update(entity: [Feature]): Promise<void>;
  delete(id: string): Promise<void>;
}
```

#### `domain/[feature].entity.ts`

```typescript
export interface [Feature]Props {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
}

export class [Feature] {
  readonly id: string;
  readonly userId: string;
  title: string;
  readonly createdAt: Date;

  constructor(props: [Feature]Props) {
    this.id = props.id;
    this.userId = props.userId;
    this.title = props.title;
    this.createdAt = props.createdAt;
  }
}
```

#### `domain/errors/[feature].errors.ts`

```typescript
export class [Feature]NotFoundError extends Error {
  constructor(id: string) {
    super(`[Feature] not found: ${id}`);
    this.name = '[Feature]NotFoundError';
  }
}

export class Not[Feature]OwnerError extends Error {
  constructor() {
    super('User is not the owner of this [feature]');
    this.name = 'Not[Feature]OwnerError';
  }
}
```

#### `application/use-cases/create-[feature].usecase.ts`

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { randomUUID } from 'crypto';
import { [FEATURE]_REPOSITORY } from '../../domain/ports/tokens';
import type { I[Feature]Repository } from '../../domain/ports/i-[feature]-repository';
import { [Feature] } from '../../domain/[feature].entity';
import { [Feature]CreatedEvent } from '../../domain/events/[feature]-created.event';

export interface Create[Feature]Command {
  userId: string;
  title: string;
}

@Injectable()
export class Create[Feature]UseCase {
  constructor(
    @Inject([FEATURE]_REPOSITORY) private readonly repo: I[Feature]Repository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(command: Create[Feature]Command): Promise<[Feature]> {
    const entity = new [Feature]({
      id: randomUUID(),
      userId: command.userId,
      title: command.title,
      createdAt: new Date(),
    });
    await this.repo.save(entity);
    this.eventEmitter.emit('[feature].created', new [Feature]CreatedEvent(entity));
    return entity;
  }
}
```

#### `[feature].controller.ts`

```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, UseFilters } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt.guard';
import { DomainExceptionFilter } from '@/common/filters/domain-exception.filter';
import { CurrentUser } from '@/features/auth/auth.decorator';
import { Create[Feature]UseCase } from './application/use-cases/create-[feature].usecase';
import { List[Feature]sUseCase } from './application/use-cases/list-[feature]s.usecase';
import { Create[Feature]Dto } from './dto/requests/create-[feature].dto';

@Controller('[feature]s')
@UseGuards(JwtAuthGuard)
@UseFilters(DomainExceptionFilter)
export class [Feature]Controller {
  constructor(
    private readonly create[Feature]: Create[Feature]UseCase,
    private readonly list[Feature]s: List[Feature]sUseCase,
  ) {}

  @Get()
  list(@CurrentUser() userId: string) {
    return this.list[Feature]s.execute({ userId });
  }

  @Post()
  create(@Body() dto: Create[Feature]Dto, @CurrentUser() userId: string) {
    return this.create[Feature].execute({ ...dto, userId });
  }
}
```

#### `infrastructure/prisma-[feature].repository.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma.service';
import type { I[Feature]Repository } from '../domain/ports/i-[feature]-repository';
import { [Feature] } from '../domain/[feature].entity';

@Injectable()
export class Prisma[Feature]Repository implements I[Feature]Repository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filter?: { userId?: string }): Promise<[Feature][]> {
    const records = await this.prisma.[feature].findMany({
      where: filter?.userId ? { userId: filter.userId } : undefined,
    });
    return records.map(this.toDomain);
  }

  async findById(id: string): Promise<[Feature] | null> {
    const record = await this.prisma.[feature].findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async save(entity: [Feature]): Promise<void> {
    await this.prisma.[feature].create({
      data: { id: entity.id, userId: entity.userId, title: entity.title, createdAt: entity.createdAt },
    });
  }

  async update(entity: [Feature]): Promise<void> {
    await this.prisma.[feature].update({ where: { id: entity.id }, data: { title: entity.title } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.[feature].delete({ where: { id } });
  }

  private toDomain(record: any): [Feature] {
    return new [Feature]({ id: record.id, userId: record.userId, title: record.title, createdAt: record.createdAt });
  }
}
```

---

#### Infrastructure commune — `common/`

```typescript
// common/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() { await this.$connect(); }
  async onModuleDestroy() { await this.$disconnect(); }
}
```

```typescript
// common/filters/domain-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

const HTTP_STATUS_MAP: Record<string, number> = {
  '[Feature]NotFoundError': HttpStatus.NOT_FOUND,
  'Not[Feature]OwnerError': HttpStatus.FORBIDDEN,
  // Ajouter une entrée par erreur domaine
};

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const name = exception instanceof Error ? exception.name : 'Error';
    const status = HTTP_STATUS_MAP[name] ?? HttpStatus.INTERNAL_SERVER_ERROR;
    const message = status < 500 ? (exception as Error).message : 'Internal server error';
    res.status(status).json({ statusCode: status, message });
  }
}
```

```typescript
// common/interceptors/array-wrap.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { map } from 'rxjs/operators';

@Injectable()
export class ArrayWrapInterceptor implements NestInterceptor {
  intercept(_ctx: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(map((data) => (Array.isArray(data) ? { items: data } : data)));
  }
}
```

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ArrayWrapInterceptor } from './common/interceptors/array-wrap.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new ArrayWrapInterceptor());
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

---

#### Adapter IA global (optionnel)

```typescript
// features/ai/adapter.ts
export interface AIAdapter {
  generateContent(prompt: string): Promise<string>;
}
export const AI_ADAPTER = 'AI_ADAPTER';

// features/ai/ai.module.ts
@Global()
@Module({
  providers: [{ provide: AI_ADAPTER, useClass: GeminiAdapter }],
  exports: [AI_ADAPTER],
})
export class AiModule {}
```

Les use cases qui ont besoin de l'IA injectent `@Inject(AI_ADAPTER) private readonly ai: AIAdapter`.

---

### 4.4 Patterns

#### A — Domain Events (communication cross-feature)

```
Feature A (émetteur)
  → eventEmitter.emit('[feature-a].created', event)
    → Feature B handler (@OnEvent('[feature-a].created'))
      → Use case Feature B
```

La feature B écoute les events de A **sans importer** le code de A.

#### B — DI par tokens (pas de couplage direct)

```typescript
// Mauvais — couplage à l'implémentation concrète
constructor(private readonly repo: PrismaUserRepository) {}

// Correct — couplage à l'interface via token
@Inject(USER_REPOSITORY) private readonly repo: IUserRepository
```

#### C — Validation des DTOs

```typescript
// dto/requests/create-[feature].dto.ts
import { IsString, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class Create[Feature]Dto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  title: string;

  @IsString()
  @IsOptional()
  description?: string;
}
```

---

### 4.5 Conventions de nommage

| Catégorie | Convention | Exemple |
|-----------|-----------|---------|
| Modules | `PascalCase` + `Module` | `[Feature]Module` |
| Controllers | `PascalCase` + `Controller` | `[Feature]Controller` |
| Use Cases | `PascalCase` + `UseCase` | `Create[Feature]UseCase` |
| Services infra | `PascalCase` + `Service` | `BcryptPasswordService` |
| Repositories infra | `Prisma` + `PascalCase` + `Repository` | `Prisma[Feature]Repository` |
| Interfaces repository | `I` + `PascalCase` + `Repository` | `I[Feature]Repository` |
| Interfaces port | `I` + description | `IPasswordService` |
| Tokens DI | `SCREAMING_SNAKE_CASE` | `[FEATURE]_REPOSITORY` |
| Entités domaine | `PascalCase` (sans suffixe) | `[Feature]` |
| Erreurs domaine | `PascalCase` + `Error` | `[Feature]NotFoundError` |
| Events domaine | `PascalCase` + `Event` | `[Feature]CreatedEvent` |
| Handlers d'events | `PascalCase` + `Handler` | `[OtherFeature]CreatedHandler` |
| DTOs requête | `Create/Update[Feature]Dto` | `Create[Feature]Dto` |
| DTOs réponse | `[Feature]ResponseDto` | `[Feature]ResponseDto` |
| Fichiers | `kebab-case` + suffixe de rôle | `create-[feature].usecase.ts` |

---

### 4.6 Schéma Prisma

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"   // ou "postgresql" en production
  url      = env("DATABASE_URL")
}

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  displayName  String
  role         UserRole  @default(FREE)
  createdAt    DateTime  @default(now())

  // Ajouter une relation par feature
  // [feature]s  [Feature][]
}

// Template de modèle à dupliquer pour chaque feature
model [Feature] {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title     String
  // ... champs spécifiques
  createdAt DateTime @default(now())
}

enum UserRole {
  FREE
  PREMIUM
}
```

**Règles Prisma** :
- IDs : `@id @default(cuid())`
- FK enfants : `onDelete: Cascade`
- Données dynamiques : `Json`
- Nommage migrations : `YYYYMMDDHHMMSS_description`

---

## 5. Communication Frontend ↔ Backend

```
┌──────────────────────────────────────────────┐
│                  FRONTEND                    │
│                                              │
│  Page / Component                            │
│       ↓ use[Feature]s()                      │
│  [Feature]sProvider  (state)                 │
│       ↓ use[Feature]Api()                    │
│  [Feature]ApiProvider  (DI via Context)      │
│       ↓ Http[Feature]Api.list()              │
│  app/api.ts  (Axios + JWT header)            │
└──────────────────┬───────────────────────────┘
                   │ GET /[feature]s
                   │ Authorization: Bearer <jwt>
                   ▼
┌──────────────────────────────────────────────┐
│                  BACKEND                     │
│                                              │
│  [Feature]Controller  @Get()                 │
│       ↓ JwtAuthGuard (valide JWT)            │
│       ↓ @CurrentUser() → userId              │
│  List[Feature]sUseCase.execute({ userId })   │
│       ↓ @Inject([FEATURE]_REPOSITORY)        │
│  Prisma[Feature]Repository.findAll()         │
│       ↓ PrismaService                        │
│  SQLite / PostgreSQL                         │
│       ↑                                      │
│  Entity[] → ResponseDto[] → JSON             │
│  ArrayWrapInterceptor → { items: [...] }     │
└──────────────────────────────────────────────┘
```

**Flux de données complet** :
1. Le composant appelle `use[Feature]s()` → lit l'état du provider
2. Le provider a appelé `api.list()` au mount → `Http[Feature]Api`
3. Axios envoie `GET /[feature]s` avec le JWT en header
4. Le guard NestJS valide le JWT → `userId` injecté via `@CurrentUser()`
5. Le controller délègue au use case
6. Le use case appelle le repository (interface)
7. Le repository Prisma exécute la requête SQL
8. La réponse remonte : `PrismaRecord → Entity → ResponseDto → JSON`
9. L'intercepteur enveloppe : `[...] → { items: [...] }`
10. `Http[Feature]Api` mappe `DTO → Model`
11. Le provider met à jour son état → React re-render

---

## 6. Checklist pour ajouter une nouvelle feature

### Frontend

- [ ] `features/[feature]/types.ts` — modèle de domaine
- [ ] `features/[feature]/api/[feature]-api.interface.ts` — contrat
- [ ] `features/[feature]/api/[feature]-api.http.ts` — implémentation + DTOs + mappers
- [ ] `features/[feature]/providers/[feature]-api-provider.tsx` — DI via Context
- [ ] `features/[feature]/providers/[feature]s-provider.tsx` — état liste
- [ ] `features/[feature]/components/` — composants de la feature
- [ ] `features/[feature]/pages/` — pages de la feature
- [ ] `features/[feature]/index.ts` — exports publics
- [ ] `features/[feature]/schema.ts` — schéma Zod (si formulaire)
- [ ] `app/router.tsx` — ajout des routes
- [ ] `App.tsx` — ajout des providers

### Backend

- [ ] `features/[feature]/domain/ports/tokens.ts`
- [ ] `features/[feature]/domain/ports/i-[feature]-repository.ts`
- [ ] `features/[feature]/domain/[feature].entity.ts`
- [ ] `features/[feature]/domain/errors/[feature].errors.ts`
- [ ] `features/[feature]/domain/events/[feature]-created.event.ts` (si event)
- [ ] `features/[feature]/application/use-cases/*.usecase.ts`
- [ ] `features/[feature]/application/handlers/*.handler.ts` (si event listener)
- [ ] `features/[feature]/dto/requests/*.dto.ts`
- [ ] `features/[feature]/dto/responses/*.dto.ts`
- [ ] `features/[feature]/infrastructure/prisma-[feature].repository.ts`
- [ ] `features/[feature]/[feature].controller.ts`
- [ ] `features/[feature]/[feature].module.ts`
- [ ] `app.module.ts` — importer le nouveau module
- [ ] `prisma/schema.prisma` — ajouter le modèle
- [ ] `common/filters/domain-exception.filter.ts` — enregistrer les nouvelles erreurs
- [ ] `prisma migrate dev --name add-[feature]`
