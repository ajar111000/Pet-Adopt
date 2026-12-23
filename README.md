# Pet-Adopt — MongoDB monolithic application

## Windows setup
## Project Description

Pet-Adopt is a full-stack web application
that helps users find and adopt pets.
It also provides pet management features.
Install Node.js 24 and MongoDB Community Server (with its Windows service running). MongoDB Compass is optional and is a GUI, not the database server. Alternatively use MongoDB Atlas with a database user and permitted network access.
Open this folder in VS Code. In CMD run:

    copy .env.example .env
    npm install
    npm run build
    npm start

Open http://localhost:4000. Demo admin password: ajar123. Normal users sign up with a password of at least eight characters. For Atlas, replace MONGODB_URI in .env with your Atlas connection string including database name petadopt. Never commit .env. The database and collections are created on startup and eight sample pets are seeded once.

## Architecture and files
React src/ -> src/api.js (Fetch REST APIs) -> server/index.js (Node HTTP server, routes, authentication and authorization) -> server/db.js (Mongoose models and connection) -> MongoDB. The same Node server serves the built dist/ frontend and APIs on port 4000. This is one deployable monolith, not microservices. MongoDB runs separately as a database service. Collections: users, sessions, pets, inquiries, saved, adoptions, settings, metadata. Admin credentials are configured in the server environment, not a separate collection. Passwords use salted scrypt; sessions use HttpOnly cookies. Express, JWT and bcrypt are not used; existing Node HTTP and session implementation is retained. The original CSS and theme are retained; selected frontend logic was corrected. Chatbot is rule-based. Old SQLite and browser data are not migrated.

## View database
Connect Compass to mongodb://127.0.0.1:27017 (or your Atlas URI). Open petadopt and select a collection. Sign up and refresh users to demonstrate persistence. Restart the app and check data remains. Do not expose credentials or real personal data during a demo.

## Deploy
Create an Atlas database and database user, configure network access for your hosting service, and set MONGODB_URI to the Atlas connection string. Upload source (not .env or node_modules) to a private Git repository. On a Node web service such as Render select Node 24, build command npm install && npm run build, start command npm start. Set NODE_ENV=production, ADMIN_PASSWORD to a new strong secret, and MONGODB_URI. Host supplies PORT. Use HTTPS. No SQLite disk needed. Review security, rate limits, validation and backups before public use.

## Verification
Backend JavaScript syntax checks passed. npm registry DNS access failed in the build environment and no MongoDB server was available, so dependency installation, actual MongoDB integration, frontend build and browser tests remain unverified. npm install generates the new lockfile. Before presenting, test signup/login, user denial of admin operations, add/delete pet, saved pets, adoption application and approval, settings, and persistence after restart.

## Final review
20 JS/JSX source files parsed with TypeScript parser; no syntax diagnostics or missing relative imports. Node backend syntax checks passed. npm install failed with EAI_AGAIN; no MongoDB server was available. Live smoke test not executed. With a disposable local database and app running, open a second terminal and run `npm run test:smoke`. This creates a test user and creates/deletes a test pet. Do not run against production.
Fixes: live inquiry counts, unavailable pet guard, JSON body and status validation, random numeric IDs, login throttling, stronger production admin password requirement, missing static asset handling. Meet & greet still uses the inquiry workflow, not a separate scheduling service.
## Technologies Used

- React.js - Frontend
- Node.js - Backend
- MongoDB - Database
- Mongoose - Database connection
- Git and GitHub - Version control