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

## Project Structure

*TODO*

## How to Run

This section describes how to set up and run the project **from scratch**. Once you've gone through this sequence, you should not have to repeat all these steps.

- [0. Install necessary tools and Clone the repo](#0-install-necessary-tools-and-clone-the-repo)
- [1. Install project libraries](#1-install-project-libraries)
- [2. Install chatbot backend tools](#2-install-chatbot-backend-tools)
- [3. Start Docker Engine, Ollama server, and QDrant database](#3-start-docker-engine-ollama-server-and-qdrant-database)
- [4. Ingest grounding sources into QDrant database](#4-ingest-grounding-sources-into-qdrant-database)
- [5. Run the project in development mode](#5-run-the-project-in-development-mode)

**When re-running the project, you only need to follow [step 3](#3-start-docker-engine-ollama-server-and-qdrant-database) and [step 5](#5-run-the-project-in-development-mode).** You should not need to repeat the other steps.

### 0. Install necessary tools and Clone the repo

**For MacOS users:** If you don't have Git, Homebrew, or NodeJS installed, follow the [Wiki](https://github.com/UTDallasEPICS/bvrit/wiki/Installing-Necessary-Tools#MacOs) to install these tools.

**For Windows users:** If you don't have Git or NodeJS installed, follow the [Wiki](https://github.com/UTDallasEPICS/bvrit/wiki/Installing-Necessary-Tools#Windows) to install these tools.

Then, if you haven't already, clone this repository to your computer in your desired directory and navigate into the repo.

```sh
git clone https://github.com/UTDallasEPICS/bvrit.git
cd bvrit
```

### 1. Install project libraries

In the project root, run the following command. It will install all the JavaScript libraries needed for the frontend, the backend, and chatbot scripts. You only need to re-run this command when new dependencies are installed (i.e. when any `package.json` changes).

```sh
npm run install:all
```

### 2. Install chatbot backend tools

You only need to install these tools **once**, if you haven't already installed them. These commands install Ollama (for running AI models locally) and the tools needed to run Docker and Docker Compose (for running a Qdrant vector database).

Installation differs slightly by operating system:
 - **macOS**: Installs Colima (a lightweight Linux VM that runs the Docker daemon (server)), the Docker CLI (client), and Docker Compose. Everything can be managed through the terminal.
 - **Windows**: installs Docker Desktop, which bundles the Docker engine (Docker daemon, Docker CLI, and Docker Compose) with a GUI interface. The Docker daemon must be started through the Docker Desktop GUI.

#### MacOS

```sh
brew install ollama colima docker docker-compose
```

#### Windows

```powershell
winget install Ollama.Ollama.Portable --source winget
winget install Docker.DockerDesktop --source winget
```

### 3. Start Docker Engine, Ollama server, and QDrant database

`npm run setup` starts an Ollama server in the background and downloads the models our application uses; it also concurrently starts a Docker container to host our Qdrant grounding sources vector database; in order for the container to start, the Docker daemon must be running (started with `colima start` or `docker desktop start`).

The Ollama server listens for requests on port 11434. The QDrant database listens for requests on port 6333.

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

When you run `docker desktop start`, you may skip logging in to Docker. Follow any instructions that show up (you may need to enable Virtual Machines and install WSL, both of which will restart your computer. Remember to run the commands Docker gives in an administrator shell).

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

### 4. Ingest grounding sources into QDrant database

This script runs through our ingestion sequence, which consists of scraping the information from our chosen online sources, chunking it, generating embeddings for each chunk, and loading the embeddings into the Qdrant database. Each step of the sequence produces an artifact in `chatbot-backend/output/`.

```sh
npm run ingest
```

This step only needs to be run **once**. Even if you stop the Docker Engine, the database contents are saved persistently in a Docker volume.

### 5. Run the project in development mode

In one terminal tab, run the frontend (port 5173):

```sh
npm run dev
```

In another terminal tab, run the backend (port 5001):

```sh
npm run dev:backend
```

Now, navigate to [`localhost:5173`](http://localhost:5173/) in your favorite web browser. You can now interact with the website locally!

## Testing

*TODO*
