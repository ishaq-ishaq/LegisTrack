# Katsina LegisTrack Implementation Plan

## Summary

Build Katsina LegisTrack as a single-server legislative workflow and public transparency platform for the Katsina State House of Assembly. The system will use Next.js, NestJS, PostgreSQL, Prisma, JWT auth, Docker Compose, Nginx, and local file storage, with mobile-first public access and role-based internal administration.

The public-facing product should take design and workflow inspiration from [PLAC BillsTrack](https://p.placbillstrack.org): a clear bill-tracking portal with homepage activity metrics, recent bills, bill stages, sponsors, categories, search, and shareable bill pages. Katsina LegisTrack should adapt this model for Katsina State legislative workflows rather than copying PLAC branding or federal chamber assumptions.

## Reference Product Direction

- Use PLAC BillsTrack as a public transparency reference for bill discovery, bill status visibility, and simple legislative data browsing.
- Prioritize a fast public homepage with summary counters, recent legislative activity, search, and direct navigation into bills, motions, members, committees, sessions, and documents.
- Make each bill page shareable and self-contained, including bill number, title, current stage, sponsor, category, last updated date, related documents, and lifecycle history.
- Replace PLAC/federal concepts such as House/Senate chambers with Katsina State House of Assembly concepts, while retaining the useful metadata pattern of sponsor, category, stage, and update history.
- Keep the visual language civic, restrained, and information-dense, with typography and layout inspired by modern public data portals.

## Technology Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS.
- Backend: NestJS, TypeScript, REST API.
- Database: PostgreSQL.
- ORM and migrations: Prisma.
- Authentication and authorization: JWT, password hashing, role-based access control.
- File storage: local server storage for MVP document uploads.
- Search: PostgreSQL-backed search for MVP, with an upgrade path to a dedicated search service if needed.
- Deployment: Docker Compose on Ubuntu VPS, with Nginx reverse proxy.
- Testing: Jest for backend/unit tests, API integration tests, and frontend component/workflow tests.
- Operations: PostgreSQL backups, uploaded-file backups, application logs, and audit logs.

## Key Changes

- Create a full-stack application with:
  - Public portal for browsing bills, motions, members, committees, sessions, documents, and search.
  - Admin portal for structured legislative data entry, lifecycle updates, document uploads, and audit visibility.
  - Backend API for RBAC-protected CRUD workflows, document metadata, search, analytics, and public read endpoints.
- Implement core roles:
  - `Admin`: full system configuration and user management.
  - `Clerk`: manage bills, motions, plenary records, proceedings, order papers, and members.
  - `Committee Clerk`: manage committee activities, hearings, reports, and related documents.
  - `Public User`: read-only access to published records.
- Use local file storage for uploaded documents in MVP, with database records linking each file to its legislative entity.

## Implementation Phases

### Phase 1: Foundation, Bills, Members, Admin

- Set up monorepo or coordinated frontend/backend apps.
- Configure PostgreSQL, Prisma schema, JWT authentication, RBAC, audit logging, Docker Compose, and Nginx deployment.
- Build member directory, bill lifecycle tracking, bill document linking, admin user management, and a PLAC BillsTrack-inspired public bill discovery experience.
- Add public homepage counters for total bills, pending/active bills, passed bills, members, committees, and recently updated records.

### Phase 2: Motions and Committees

- Add motions module with status tracking, sponsors, dates, related documents, and public publishing controls.
- Add committees, committee membership, hearings, reports, and committee clerk permissions.

### Phase 3: Plenary, Order Paper, Proceedings

- Add plenary session records, agenda/order paper creation, proceedings, attendance metadata, and document publishing.
- Link sessions to bills, motions, order papers, and proceedings where applicable.

### Phase 4: Analytics and Notifications

- Add dashboards for legislative activity, bill progress, data completeness, update frequency, and system usage.
- Add basic notifications for internal workflow updates and public-facing recent activity.

## Data And Interfaces

- Use Prisma models for users, roles, members, bills, motions, committees, sessions, order papers, proceedings, documents, audit logs, and publication status.
- Expose protected admin APIs for create/update/delete operations and public APIs for published records only.
- Add search across titles, sponsors, bill numbers, motion references, committees, members, and document metadata.
- Maintain audit records for authenticated create/update/delete actions, including actor, entity, action, timestamp, and changed fields.
- Add public summary endpoints for homepage metrics, recent bills, recent motions, recently published documents, and search results.
- Add public bill detail endpoints that return sponsor, category, current stage, lifecycle history, documents, and share metadata.

## Non-Functional Requirements

- Mobile-first UI with fast public browsing on low-bandwidth connections.
- Public pages should be shareable, crawlable, and optimized for official transparency use, including readable page titles and metadata for bill detail pages.
- Secure JWT authentication with password hashing, RBAC checks, and protected upload endpoints.
- NDPR-aware handling of user/admin data with minimal personal data collection.
- Single VPS optimization: Docker Compose deployment, Nginx reverse proxy, PostgreSQL backups, file backup strategy, and indexed database queries.
- Prepare an upgrade path to external object storage and managed cloud services without changing public behavior.

## Test Plan

- Unit tests for RBAC policy checks, lifecycle status transitions, publication visibility, and audit-log creation.
- API integration tests for auth, bills, members, motions, committees, sessions, documents, and public read endpoints.
- Frontend tests for admin workflows, public browsing, mobile layouts, search, and empty/error states.
- Frontend tests for PLAC BillsTrack-inspired public flows: homepage metrics, recent bills list, bill detail page, lifecycle timeline, search, and sharing metadata.
- Deployment smoke test using Docker Compose: app boots, database migrates, login works, document upload works, and public pages load.
- Backup/restore rehearsal for PostgreSQL and uploaded files before production launch.

## Assumptions

- MVP starts with local file storage, not cloud object storage.
- Public users do not need accounts.
- The official workflow authority remains with internal Clerk/Admin roles; public records show only published data.
- PLAC BillsTrack is a reference for product direction and public UX patterns only; Katsina LegisTrack will use its own branding, data model labels, roles, and deployment stack.
- Notifications in Phase 4 can begin as in-app or email-ready backend events, with SMS/WhatsApp deferred unless later required.
- The provided PRD is the source of truth for scope; detailed UI copy, exact status names, and final legislative workflow labels will be refined during implementation.
