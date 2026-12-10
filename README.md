# StudyStack

A MERN web app for sharing course resources

## Team Members and roles
- Ethan Bittle - backend (MongoDB set up, Course Mongoose model, seed data) frontend (React app setup with vite)
- Tristan Gibson - create Node.js
- Hunter McCall -
- Bronson Juette -

# Video Presentation

## How to Run

1. In `server`, run `npm install`. If `.env` does not exist, copy `.env.example` to `.env`. Add a valid `MONGODB_URI` and set:

   ```env
   PORT=5001
   CLIENT_ORIGIN=http://localhost:5173
   ```

2. In `client`, run `npm install`. Create `.env.local` if it does not exist and add:

   ```env
   VITE_API_URL=http://localhost:5001/api
   ```

3. In a terminal in `server`, run `npm run dev`.
4. In a separate terminal in `client`, run `npm run dev`.
5. Open [http://localhost:5173](http://localhost:5173).

Optional: run `npm run seed` from `server` to load sample data. This deletes all existing courses and resources first.

Port 5001 avoids the port 5000 conflict with AirPlay on macOS. Restart the servers after changing environment files.
