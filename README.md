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
- **Database**: [MongoDB](https://www.mongodb.com/docs)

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

## Getting Started

### Chatbot backend setup: MacOS

This is for if you don't want to install extra apps and already have Homebrew installed. The purpose is to install dependencies, Ollama server, a Linux VM to run Docker, Docker, and Docker compose.

In the `chatbot-backend` folder:

```sh
npm install
brew install ollama colima docker docker-compose
colima start
npm run setup
npm run ingest
```

### Chatbot backend setup: Windows

This assumes you already have `npm` and `winget` installed. See the Wiki for help installing `npm`. `winget` should be installed by default.

This requires fewer installations than Mac because Docker Desktop bundles the Docker CLI, Docker Compose, and the Docker engine. However, it does require you to start the Linux VM that Docker Engine needs from the Docker Desktop GUI instead of from command line.

In the `chatbot-backend` directory:

```powershell
npm install
winget install Ollama.Ollama.Portable --source winget
winget install Docker.DockerDesktop --source winget
docker desktop start
```

Skip logging in to Docker. Follow any instructions that show up (you may need to enable Virtual Machines and install WSL, both of which will restart your computer. Remember to run the commands Docker gives in an administrator shell).

```powershell
npm run setup
npm run ingest
```

<details>
  <summary>PowerShell not recognizing your commands?</summary>

  If you get an error message similar to <em>"The term '\<cmd\>' is not recognized as the name of a cmdlet, function, script file, or operable 
program"</em>, but you know you installed the tool, try updating your shell's path with the following command:

  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  ```
</details>


## Testing

*TODO*
