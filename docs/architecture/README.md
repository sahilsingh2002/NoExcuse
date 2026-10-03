# NoExcuse — Architecture Documentation

> **Engineering knowledge base for the NoExcuse project.**
> Last updated: 2026-10-04

## Purpose

This directory serves as the single source of truth for NoExcuse's architecture, database schema, API contracts, service dependencies, and component design. Every engineering decision that shapes the system should be reflected here.

## Document Index

| Document | Description |
|----------|-------------|
| [System Overview](./01-system-overview.md) | High-level architecture, tech stack, and project structure |
| [Database Schema](./02-database-schema.md) | All tables, columns, constraints, indexes, enums, and entity relationships |
| [API Reference](./03-api-reference.md) | All REST endpoints, request/response contracts, and auth requirements |
| [Backend Services](./04-backend-services.md) | Service layer design, dependencies, and business logic flows |
| [Security & Authentication](./05-security-authentication.md) | JWT auth flow, filter chain, security configuration |
| [Frontend Architecture](./06-frontend-architecture.md) | React app structure, state management, routing, and API integration |
| [Configuration & Environment](./07-configuration-environment.md) | Application properties, environment variables, seed data |
| [Dependency Map](./08-dependency-map.md) | Inter-component dependencies and data flow diagrams |

## Conventions

- **Keep in sync**: Update these docs whenever code changes affect architecture, schema, APIs, or service contracts.
- **Verify against code**: Documentation is a snapshot. Always cross-reference with the actual codebase before relying on specifics.
- **Mark unknowns**: If something cannot be verified, explicitly mark it with `⚠️ NEEDS INVESTIGATION`.
