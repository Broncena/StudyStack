# StudyStack Backend

Node.js/Express REST API for the StudyStack course resource sharing application.

## Requirements
- Node.js LTS and npm
- MongoDB database (MongoDB Atlas is suitable)

## Setup
1. Open a terminal in this folder.
2. Run `npm install`.
3. Copy `.env.example` to a file named `.env`.
4. Replace `MONGODB_URI` with your MongoDB connection string. Keep credentials private.
5. Set `CLIENT_ORIGIN` to your React app's origin (Vite commonly uses `http://localhost:5173`; Create React App commonly uses `http://localhost:3000`).
6. Run `npm run dev` to start the development server, or `npm start`.
7. Visit `http://localhost:5000/` to check that the API is running.

## Resource fields
- `title` (required)
- `courseName` (required)
- `category` (required)
- `description`
- `content`
- `url`
- `submittedAt` (automatically set)

## API endpoints
Base URL: `http://localhost:5000/api/resources`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/resources` | Retrieve all resources |
| GET | `/api/resources/:id` | Retrieve one resource |
| POST | `/api/resources` | Create a resource |
| PUT | `/api/resources/:id` | Update a resource |
| DELETE | `/api/resources/:id` | Delete a resource |

## Search and filters
- `GET /api/resources?search=biology` searches titles, course names, categories, descriptions, and content.
- `GET /api/resources?course=Biology%20101` filters by course.
- `GET /api/resources?category=Study%20Guide` filters by category.
- Search and filters can be combined.

## Course Fields
- `code` (required, unique)
- `name` (requried)
-`instructor`

## Course endpoints
Base URL: `http://localhost:5000/api/courses`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/courses` | Retrieve all courses |
| GET | `/api/courses/:id` | Retrieve one course |
| POST | `/api/courses` | Create a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |

## Seed Data
Run `npm run seed` to load sample courses and resources.
WARNING: DOES DELETE ALL EXISTING DATA FIRST

The script prints which database it is about to wipe and waits for you to type `yes`. Anything else cancels and changes nothing. To skip the question in a script, run `npm run seed -- --yes`.

Course codes are always saved in uppercase, so `cs 1050` and `CS 1050` count as the same code.

## Testing
with server running, open a second terminal and run `node test-api.js` to test create, read, update, and error handling.

## Example POST body
```json
{
  "title": "Chapter 1 Study Guide",
  "courseName": "Biology 101",
  "category": "Study Guide",
  "description": "Review notes for the first exam.",
  "content": "Key terms and practice questions.",
  "url": ""
}
```

## Example Axios usage in React
```js
import axios from "axios";
const API = "http://localhost:5000/api/resources";

const allResources = await axios.get(API);
const matches = await axios.get(API, { params: { search: "biology", category: "Study Guide" } });

const created = await axios.post(API, {
  title: "Chapter 1 Study Guide",
  courseName: "Biology 101",
  category: "Study Guide",
  description: "Review notes",
  content: "Study material"
});

await axios.put(`${API}/${resourceId}`, { title: "Updated Study Guide" });
await axios.delete(`${API}/${resourceId}`);
```

## Scope notes
This backend covers the resource CRUD and search/filter functions described in the proposal. User accounts, authentication, and file uploads are not included because they are not specified in the current proposal. The `content` field stores text and `url` stores an external link; uploading actual files would require additional implementation.
