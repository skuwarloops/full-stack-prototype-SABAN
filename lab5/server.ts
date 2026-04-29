// lab5/src/server.ts
import express, { Application } from 'express';
import cors from 'cors';
import { errorHandler } from './_middleware/errorHandler';
import { initialize } from './_helpers/db';
import usersController from './users/users.controller';

const app: Application = express();

// ── MIDDLEWARE ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS — allow Lab 2 frontend to call this backend.
// Accepts requests from:
//   • file://  (opening index.html directly in browser)
//   • http://localhost:xxxx  (any local dev server / Live Server)
//   • http://127.0.0.1:xxxx
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. file://, Postman, curl)
    if (!origin) return callback(null, true);
    const allowed =
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1') ||
      origin.startsWith('file://');
    if (allowed) return callback(null, true);
    callback(new Error(`CORS: origin "${origin}" not allowed`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── ROUTES ──
app.use('/users', usersController);

// ── ERROR HANDLER (must be last) ──
app.use(errorHandler);

// ── START ──
const PORT = process.env.PORT || 4000;

initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Lab 5 API running  →  http://localhost:${PORT}`);
      console.log(`   Lab 2 frontend can fetch from http://localhost:${PORT}/users`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to initialize database:', err);
    process.exit(1);
  });
