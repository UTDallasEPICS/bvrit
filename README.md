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

### 2. Install chatbot tools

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

### 3. Start Docker daemon, Ollama server, and Qdrant database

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

### 4. Ingest grounding sources into QDrant database

This script ingests grounding source data into the Qdrant database. Each step of the sequence produces an artifact in `chatbot-backend/output/`.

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
