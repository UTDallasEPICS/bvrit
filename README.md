# PawGo: A Unified Digital Pet-care and Adoption Management Software

## Project Overview

PawGo is a web application we are developing for our community partner, [People for Animals](https://pfahyd.org/) (PFA).

The goal of this project is to provide PFA with a platform that will help them:
 - List adoptable animals in an easily searchable dashboard visible to community members
 - Receive adoption requests and paperwork through the online platform
 - Disseminate safe and reliable pet-care guidance to community members without requiring staff to manually respond to routine questions

## Stack

PawGo uses a **MERN** stack.

- **UI Framework**: [React](https://react.dev/learn)
- **Backend Runtime**: [Node.js](https://nodejs.org/en/about)
- **Backend Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB Atlas](https://www.mongodb.com/docs)

### Additional Language / Tooling

| Category | Technology |
| - | - |
| Language | JavaScript |
| Frontend build tool | Vite |
| React component syntax | JavaScript XML (`.jsx`) |
| Package manager | `npm` |
| Linting | ESLint |

### Important Packages and Dependencies

| Package / Technology | Purpose |
| - | - |
| React.js | Builds the frontend user interface |
| React DOM | Renders React components in the browser |
| React Router DOM | Handles navigation between application pages |
| Axios | Communicates with backend APIs |
| Bootstrap | Provides responsive UI components and styling |
| React Icons | Provides icons throughout the application |
| Vite | Frontend development server and build tool |
| Express.js | Handles backend APIs and server-side operations |
| Node.js | Runs the backend application |
| Mongoose | Connects and interacts with MongoDB |
| Express Session | Manages user authentication sessions |
| Connect-Mongo | Stores user sessions in MongoDB |
| Bcrypt | Hashes passwords securely |
| Multer | Handles pet image uploads |
| CORS | Enables communication between frontend and backend |
| Dotenv | Manages environment configuration |
| Google Auth Library | Verifies Google authentication tokens |
| React OAuth Google | Provides Google sign-in functionality |

## Third-Party Integrations

| Integration | What it does |
| - | - |
| **MongoDB Atlas** | Cloud database. Stores user information, pet details, adoption applications, and session information, accessed through Mongoose. |
| **Google OAuth** | Google sign-in for registered users. The backend verifies Google ID tokens before creating an authenticated session. |
| **GitHub** | Source code management and collaboration: code reviews, pull requests, and development coordination. |
| **Multer** | Handles pet image uploads and stores them in the application's local upload directory. |

**Not currently implemented:** Stripe or other payment gateways, HubSpot, Auth0, external email or SMS services, and external AI API integration. The chatbot runs on locally hosted tools (Ollama and Qdrant), not an external AI API.

## Project Structure

*TODO: fill in the full structure. Top-level folders:*

| Folder | Contents |
| - | - |
| `frontend/` | React + Vite application (production build is generated in `frontend/dist`) |
| `backend/` | Node.js + Express API |
| `chatbot-backend/` | Chatbot ingestion scripts and chatbot logic (ingestion artifacts are written to `chatbot-backend/output/`) |

## Quick start

How to start the project after you've completed the full setup in the [How to Run](#how-to-run) section.

<table>
<tr>
    <th>Step</th>
    <th>macOS</th>
    <th>Windows</th>
</tr>
<tr>
    <td>1. Start Docker</td>
    <td><code>colima start</code></td>
    <td><code>docker desktop start</code></td>
</tr>
<tr>
    <td>2. Start Ollama and Qdrant</td>
    <td colspan="2"><code>npm run setup</code></td>
</tr>
<tr>
    <td>3. Start frontend</td>
    <td colspan="2"><code>npm run dev</code></td>
</tr>
<tr>
    <td>4. Start backend</td>
    <td colspan="2"><code>npm run dev:backend</code></td>
</tr>
</table>

## How to Run

This section describes how to set up and run the project **from scratch**. You only need to go through this sequence once; after, just follow the [Quick Start](#quick-start) to run.

### Prerequisites

- Node.js and npm
- Git
- VS Code
- A MongoDB Atlas account (or access to the team's cluster)
- Google OAuth credentials for Google sign-in

### 0. Install necessary tools and Clone the repo

Ensure you have Git and Node.js installed (macOS users also need Homebrew). See the [Wiki](https://github.com/UTDallasEPICS/bvrit/wiki/Installing-Necessary-Tools) for installation instructions.

Then, if you haven't already, clone this repository to your computer in your desired directory and navigate into the repo.

```sh
git clone https://github.com/UTDallasEPICS/bvrit.git
cd bvrit
```

### 1. Install project libraries

From the project root, run the following command to install dependencies for the frontend, backend, and chatbot scripts.

```sh
npm run install:all
```

### 2. Configure environment variables

Environment files hold secrets and are **not committed to git**. Each developer creates their own.

#### Backend

Create `backend/.env` using the existing environment example, with the following variables:

```env
PORT=5001
NODE_ENV=development
SECRET_KEY=<session-secret>
ADMIN_EMAIL=<admin-email>
MONGO_URI=<mongodb-connection-string>
MONGO_DB_NAME=pawgoUT
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=<google-client-id>
```

| Variable | Description |
| - | - |
| `PORT` | Port the Express server runs on (5001 in development) |
| `NODE_ENV` | `development` locally |
| `SECRET_KEY` | Secret used to sign session cookies |
| `ADMIN_EMAIL` | Email of the authorized admin account |
| `MONGO_URI` | MongoDB Atlas connection string (contains a password, so never commit or share it) |
| `MONGO_DB_NAME` | Database name |
| `CLIENT_URL` | Frontend address, used for CORS and session settings |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID, used to verify Google ID tokens |

> **Note:** if your Atlas connection fails with a timeout, your IP address may need to be added under Network Access in Atlas. If your password contains special characters (`@ : / ? #`), URL-encode them in `MONGO_URI`.

#### Frontend

Create `frontend/.env`:

```env
VITE_GOOGLE_CLIENT_ID=<google-client-id>
```

Restart the frontend dev server after changing `.env`; Vite reads it only at startup. Ask a teammate for the development Google client ID, or create one in Google Cloud Console with `http://localhost:5173` as an authorized JavaScript origin.

### 3. Install chatbot tools

Install these tools **once**, if you haven't already. Ollama is a tool for running AI models locally, and Docker is a containerization tool that we use to run our Qdrant vector database locally.

#### MacOS

```sh
brew install ollama colima docker docker-compose
```

#### Windows

```powershell
winget install Ollama.Ollama.Portable --source winget
winget install Docker.DockerDesktop --source winget
```

<details>
<summary>How do installations differ by operating system?</summary>

| Tool | macOS Installation | Windows installation |
|-|-|-|
| Linux VM & Docker Daemon | Colima | Docker Desktop |
| Docker CLI client | `docker` | Included with Docker Desktop |
| Docker Compose | `docker-compose` | Included with Docker Desktop |

</details>

### 4. Start Docker daemon, Ollama server, and Qdrant database

The following commands start the Docker daemon, a Qdrant database (port 6333), the Ollama server (port 11434), and download models if needed.

#### MacOS

```sh
colima start
npm run setup
```

<details>
<summary><strong>How to stop these processes?</strong></summary>

Stop the Docker daemon (stops running containers as well) with:

```sh
colima stop
```

Stop the Ollama server with (finds the PID of the `ollama serve` command started by the setup script and sends it a `SIGKILL`): 

```sh
kill -9 `ps -e | grep -e "\d ollama serve" | head -n1 | cut -f1 -d' '`
```
</details>

#### Windows

When you run `docker desktop start`, skip logging in to Docker. Follow any instructions that show up (you may need to enable Virtual Machines and install WSL, both of which will restart your computer. Remember to run the commands Docker gives in an administrator shell).

```powershell
docker desktop start
npm run setup
```

<details>
  <summary><strong>PowerShell not recognizing your commands?</strong></summary>

  If you get an error message similar to <em>"The term <code>\<cmd\></code> is not recognized as the name of a cmdlet, function, script file, or operable 
program"</em>, but you know you installed the tool, try updating your shell's path with the following command:

  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  ```
</details>

<details>
<summary><strong>How to stop these processes?</strong></summary>

Stop the Docker daemon (stops running containers as well) with:

```powershell
docker desktop stop
```

Stop the Ollama server with (finds the Ollama process and stops it): 

```powershell
Get-Process ollama | Select-Object -First 1 | Stop-Process
```
</details>

### 5. Ingest grounding sources into QDrant database

This script ingests grounding source data into the Qdrant database. Each step of the sequence produces an artifact in `chatbot-backend/output/`.

```sh
npm run ingest
```

This step only needs to be run **once**. Even if you stop the Docker Engine, the database contents are saved persistently in a Docker volume.

### 6. Run the project in development mode

From the project root, in one terminal tab, run the frontend (port 5173):

```sh
npm run dev
```

In another terminal tab, run the backend (port 5001):

```sh
npm run dev:backend
```

You can also start each from its own folder (`cd frontend && npm run dev`, `cd backend && npm run dev`).

Now, navigate to [`localhost:5173`](http://localhost:5173/) in your favorite web browser. You can now interact with the website locally!

### 7. Verify the application

- Verify frontend and backend connectivity
- Test user registration and login
- Test Google authentication
- Verify pet listings
- Test adoption application submission
- Verify admin dashboard functionality
- Test adoption approval and rejection

## User Roles and Workflows

PawGo supports two application roles: **Citizen** and **Admin**. PFA operations are handled through the Admin interface rather than a separate PFA authentication system.

### Citizen / Pet Adopter

1. Opens the PawGo application.
2. Registers or logs into the platform.
3. Browses available pets in the Adoption section.
4. Views individual pet details.
5. Submits an adoption application.
6. The application is stored with a Pending status.
7. The administrator reviews the application.
8. The citizen can view their application history and adoption status through their profile.

### Admin

1. Logs into the application using the authorized admin account.
2. Accesses the Admin Dashboard.
3. Views dashboard statistics, including pet and adoption application counts.
4. Manages available pet listings.
5. Adds new pets with details and images.
6. Views submitted adoption applications.
7. Reviews applications.
8. Approves or rejects adoption requests.
9. When an application is approved, the pet's status is updated to Adopted, and competing pending applications are rejected.

### PFA / Community Partner

PFA operations are currently managed through the Admin interface.

1. PFA administrators access the Admin Dashboard.
2. View and manage available pet listings.
3. Add pet information, including name, age, gender, vaccination status, and images.
4. Monitor adoption applications submitted by citizens.
5. Review applications and make approval or rejection decisions.
6. Update pet availability through the adoption management workflow.

There is currently no separate Community Partner login or dedicated partner dashboard.

## Deployment Notes

PawGo consists of three main components:

| Component | Technology |
| - | - |
| Frontend | React.js with Vite |
| Backend | Node.js with Express.js |
| Database | MongoDB Atlas |

**Frontend deployment**
- Build the React application using Vite.
- The production build is generated inside `frontend/dist`.
- The frontend can be deployed using a static hosting provider.

**Backend deployment**
- Requires a hosting environment supporting Node.js.
- The Express server runs on port 5001 during local development.
- Production environment variables must be configured.
- CORS and session settings must support the deployed frontend domain.

**Database deployment**
- MongoDB Atlas is used for cloud database connectivity.
- The backend connects through Mongoose.
- MongoDB transactions are used when processing adoption approvals.

**Deployment considerations**
- Frontend API URLs currently point to the local backend and must be updated for production.
- Pet images currently use local storage and require persistent storage for production deployment.
- Production deployment requires HTTPS for secure session cookies.
- The chatbot depends on Ollama and Qdrant, which need their own hosting (including enough memory or GPU for the models) before it can run in production.

The main PawGo repository does not currently contain a completed production deployment configuration.

