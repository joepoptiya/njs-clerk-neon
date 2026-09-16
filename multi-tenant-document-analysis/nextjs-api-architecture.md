# SaaS API and Next.js Architecture

> **Status: aspirational, not yet implemented.** As of the Phase 1 API work
> (external API + api_keys), `db/queries/*.ts` is a Data Access Layer only —
> there is no Application Layer between it and Server Components/Actions/Route
> Handlers, which violates the boundary this doc mandates below. Convergence
> on shared operations currently holds only because every entry point happens
> to call the same `db/queries/*.ts` functions directly, not because a layer
> enforces it. Decision (2026-09-15): defer introducing the Application Layer
> until Phase 2 business logic (validation, calculations, multi-step
> mutations) makes the need concrete, rather than building it speculatively
> ahead of real requirements. Revisit before Phase 2 adds business rules that
> need to live somewhere other than a query function or a route handler.

## Objective

The platform should optimize for **rapid go-to-market today** while maintaining reasonable architectural boundaries so the backend can be separated and independently scaled later if the SaaS grows enough to require it.

We are intentionally **not building a separately deployed backend service at this stage**.

---

## Architecture: Modular Monolith

The initial platform will use a **modular monolith** architecture built around Next.js.

~~~text
                         Next.js Application

 ┌─────────────────────────────────────────────────────────────┐
 │                                                             │
 │  Server Components ───────┐                                 │
 │                            │                                 │
 │  Server Actions ──────────┼────► Application Layer          │
 │                            │             │                    │
 │  Route Handlers ──────────┘             ▼                    │
 │       /api/v1/*                    Domain Logic              │
 │                                         │                    │
 │                                         ▼                    │
 │                                  Data Access Layer           │
 │                                         │                    │
 └─────────────────────────────────────────┼────────────────────┘
                                           │
                                           ▼
                                    Neon PostgreSQL
~~~

---

## Core Architectural Boundary

The **Application Layer is the canonical interface to backend functionality**.

Next.js presentation code MUST NOT directly access Drizzle or PostgreSQL.

The following is prohibited:

~~~text
Server Component
      ↓
   Drizzle
      ↓
 PostgreSQL
~~~

Instead:

~~~text
Server Component
      ↓
Application Operation
      ↓
Domain / Business Logic
      ↓
Data Access
      ↓
PostgreSQL
~~~

---

## Server Components

Server Components MAY invoke application-layer operations directly because they are already executing inside the server runtime.

They MUST NOT:

- contain business logic
- implement authorization rules independently
- execute Drizzle queries directly
- access PostgreSQL directly

---

## Server Actions

Server Actions are transport/UI adapters.

They MAY invoke application-layer operations directly.

They MUST remain thin and MUST NOT become an alternative implementation of business operations.

Conceptually:

~~~text
Server Action
     ↓
Application Operation
     ↓
Domain Logic
     ↓
Data Access
~~~

---

## HTTP API

The platform will expose HTTP endpoints using Next.js Route Handlers, generally under:

~~~text
/api/v1/*
~~~

The HTTP API provides an interface for consumers that require an HTTP boundary, including:

- browser/client-side requests
- external integrations
- webhooks
- future mobile applications
- customer APIs
- automation
- AI agents
- CLI tools

Route Handlers MUST invoke the same application operations used by Server Components and Server Actions.

Example:

~~~text
Server Component ─────┐
                      │
Server Action ────────┼────► createProject()
                      │
POST /api/v1/projects ┘
~~~

There MUST NOT be separate implementations of `createProject()` for Server Actions and HTTP APIs.

---

## Critical Architectural Invariant

All entry points into a business capability MUST converge on the same application operation.

For example:

~~~text
                   createProject()

Server Component ───────┐
                        │
Server Action ──────────┼────► Application Layer
                        │
API Route Handler ──────┘
~~~

Authentication, authorization, tenant context, validation, business rules, persistence behavior, and auditing MUST NOT diverge based on which transport invoked the operation.

---

## Why We Are Not API-Only

An API-only architecture would require Next.js server-side code to make HTTP requests back into the platform:

~~~text
Server Component
      ↓ HTTP
/api/v1/projects
      ↓
Application
~~~

This provides a strong network boundary but introduces additional HTTP, serialization, authentication propagation, deployment complexity, and latency.

We do not currently have a business or scaling requirement that justifies this complexity.

---

## Why We Are Not Using Direct Database Access

Although Next.js permits Server Components to directly access databases, this would tightly couple the presentation layer to persistence:

~~~text
React / Next.js
       ↓
    Drizzle
       ↓
 PostgreSQL
~~~

This architecture is intentionally prohibited.

The Application Layer provides the separation boundary instead.

---

## Future Backend Extraction

If scale eventually requires independent backend deployment, the architecture should be capable of evolving from:

~~~text
Next.js
   ↓
Application Layer
   ↓
PostgreSQL
~~~

to:

~~~text
Next.js
   ↓ HTTP
Platform API
   ↓
Application Layer
   ↓
PostgreSQL
~~~

The objective is for the Application Layer, domain logic, authorization model, and persistence logic to survive this transition with minimal redesign.

---

## Architectural Principle

Optimize for the architecture required **today**, while preserving clean boundaries for the architecture that may be required **tomorrow**.

Therefore:

**Use a modular monolith now, maintain a hard Application Layer boundary, prohibit presentation-layer database access, and defer a separately deployed backend until scaling or organizational requirements justify it.**