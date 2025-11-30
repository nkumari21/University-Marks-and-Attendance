# University Marks - Fixed Fullstack

This zip contains a fixed version of the University-marks project with backend (Express + MongoDB) and frontend (React).

## Setup

1. Backend:
   - cd backend
   - copy `.env.example` to `.env` and fill `MONGO_URI` and `JWT_SECRET`
   - npm install
   - npm run dev   (requires nodemon) or npm start

2. Frontend:
   - cd ../frontend
   - npm install
   - npm start

Make sure backend is running (default port 5000). Frontend expects API at http://localhost:5000/api.

CORS is enabled for localhost:3000 and 3001.

