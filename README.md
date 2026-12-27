# Taskforge

A task management application built with Next.js, NestJS, Prisma, and PostgreSQL.

Taskforge helps teams organize projects, manage tasks and subtasks, collaborate through comments, and keep track of meetings and announcements.

## Features

- User authentication and demo access
- Project management
- Task and subtask management
- Task categories, priorities, and statuses
- Comments and file attachments
- Announcements and notifications
- Meeting scheduling
- Activity logs
- Admin and employee views

## Tech Stack

**Frontend**

- Next.js
- React
- TypeScript
- Tailwind CSS
- DaisyUI

**Backend**

- NestJS
- Prisma ORM
- PostgreSQL
- Swagger API documentation

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_FRONTEND_REPOSITORY_URL
cd taskforge-frontend
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=https://taskforge-backend-ewsdh56on-zannatun-nyems-projects.vercel.app
```

### 4. Start the development server

```bash
pnpm dev --port 5000
```

Open:

http://localhost:5000

## API Documentation

The backend API is documented using Swagger.

[View Taskforge API Documentation](https://taskforge-backend-ewsdh56on-zannatun-nyems-projects.vercel.app/api/docs)

## Deployment

The frontend can be deployed using Vercel.

Configure the following environment variable in Vercel:

```env
NEXT_PUBLIC_API_URL=https://taskforge-backend-ewsdh56on-zannatun-nyems-projects.vercel.app
```

## License

This project is developed as a portfolio project.
