# TaskFlow — MERN Task Manager

![Cover](https://sohaib3294.github.io/images/mern-taskflow.svg)

**Live Demo:** [https://mern-taskflow-beta.vercel.app](https://mern-taskflow-beta.vercel.app)

Full-stack task manager: register/login (JWT), personal tasks with priority and status, protected API.

## Stack
MongoDB (Mongoose) · Express · React · Node.js · JWT · bcrypt

## Run locally
```bash
cd server && npm install && cp .env.example .env  # set MONGO_URI + JWT_SECRET
npm run dev
cd ../client && npm install && npm run dev
```

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | – | Create account |
| POST | /api/auth/login | – | Get JWT |
| GET | /api/tasks | ✓ | My tasks |
| POST | /api/tasks | ✓ | Create task |
| PUT | /api/tasks/:id | ✓ | Update task |
| DELETE | /api/tasks/:id | ✓ | Delete task |

## Security notes
Passwords hashed with bcrypt; tasks scoped to the logged-in user; validation on every write.
