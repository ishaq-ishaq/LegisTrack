# Katsina LegisTrack

Katsina LegisTrack is a legislative workflow, tracking, and public transparency platform for the Katsina State House of Assembly.

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: NestJS, TypeScript, Prisma
- Database: PostgreSQL
- Auth: JWT with role-based access control
- Deployment: Docker Compose, Nginx, local file storage

## Local Development

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL with Docker:

   ```bash
   docker compose up -d postgres
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Run migrations and seed data:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start both apps:

   ```bash
   npm run dev
   ```

The public web app runs on `http://localhost:3000`.
The API runs on `http://localhost:4000`.

Default seeded admin:

- Email: `admin@ktlegistrack.local`
- Password: `ChangeMe123!`

Change the password immediately outside local development.
