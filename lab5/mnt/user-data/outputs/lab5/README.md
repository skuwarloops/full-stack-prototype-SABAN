# Lab 5 — Express + Sequelize + MySQL Backend

REST API running on `http://localhost:4000`.  
Connected to the **Lab 2** frontend.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Make sure MySQL is running, then start the server
npm run dev
```

The server will:
- Auto-create the `typescript_crud_api` database if it doesn't exist
- Sync the `users` table via Sequelize
- Listen on port **4000**

## API Endpoints

| Method | Route        | Description      |
|--------|------------- |------------------|
| GET    | /users       | Get all users    |
| GET    | /users/:id   | Get user by ID   |
| POST   | /users       | Create user      |
| PUT    | /users/:id   | Update user      |
| DELETE | /users/:id   | Delete user      |

## Folder Structure

```
lab5/
├── src/
│   ├── _helpers/
│   │   ├── db.ts          ← Sequelize init + DB connection
│   │   └── role.ts        ← Role enum (Admin | User)
│   ├── _middleware/
│   │   ├── errorHandler.ts
│   │   └── validateRequest.ts
│   ├── users/
│   │   ├── user.model.ts
│   │   ├── user.service.ts
│   │   └── users.controller.ts
│   └── server.ts          ← Express app entry point
├── config.json            ← DB credentials (edit this)
├── package.json
└── tsconfig.json
```

## Database Config

Edit `config.json`:
```json
{
  "database": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "",
    "database": "typescript_crud_api"
  }
}
```
