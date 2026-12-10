# StudyStack

A MERN web app for sharing course resources

## Team Members and roles
- Ethan Bittle - backend (MongoDB set up, Course Mongoose model, seed data) frontend (React app setup with vite)
- Tristan Gibson - create Node.js
- Hunter McCall - frontend (shared helpers), back end (input validation and error handling), database (uppercase course codes, seed confirmation)
- Bronson Juette -

# Video Presentation
YouTube link: TODO add the link before submitting

Slide deck: TODO add the file name (the deck is included in the submission zip and referenced in the video)

## How to Run

1. In `server`, run `npm install`. If `.env` does not exist, copy `.env.example` to `.env` and add a valid `MONGODB_URI`. The example already sets the other two values:

   ```env
   PORT=5001
   CLIENT_ORIGIN=http://localhost:5173
   ```

2. In `client`, run `npm install`. No setup is needed, because the client talks to `http://localhost:5001/api` by default. To use a different server address, copy `.env.example` to `.env.local` and change `VITE_API_URL`:

   ```env
   VITE_API_URL=http://localhost:5001/api
   ```

3. In a terminal in `server`, run `npm run dev`.
4. In a separate terminal in `client`, run `npm run dev`.
5. Open [http://localhost:5173](http://localhost:5173).

Optional: run `npm run seed` from `server` to load sample data. This deletes all existing courses and resources first, so it shows which database it will wipe and waits for you to type `yes`.

Port 5001 avoids the port 5000 conflict with AirPlay on macOS. Restart the servers after changing environment files.
