# 🌉 KulturBrück

> Connecting people through culture, language, and shared experiences.
---

## 🌟 What is KulturBrück?

**KulturBrück** is a cultural exchange platform that connects people based on shared interests, languages, and goals.

It enables users to:

* 🌍 Find cultural partners
* 🗣 Practice languages in real scenarios
* 🤝 Collaborate through structured tasks
* 🤖 Get AI-powered assistance

---

## 🎯 Problem & Solution

### ❌ Problem

* Language learning lacks real interaction
* Cultural exchange is fragmented
* No structured way to collaborate with strangers

### ✅ Solution

KulturBrück introduces:

* Smart **matching system**
* Guided **task-based interaction**
* AI-powered **communication support**

---

## 👥 User Experience

```mermaid
flowchart LR
    User --> Register
    Register --> Match
    Match --> Partner
    Partner --> Task
    Task --> Progress
    Progress --> LevelUp
```

---

## ✨ Core Features

### 🔗 Smart Matching

* Match users by language, interests, and goals

### 📋 Task-Based Interaction

* Structured collaboration (not just chatting)

### 🤖 AI Assistance

* Powered by Ollama
* Translation, explanation, conversation help

### 🧩 Dynamic CMS (Wagtail)

* Modern backend UI
* Admin-controlled pages

---

## ⚡ Installation

| Follow these steps to set up and run the project locally.

### 1. Environment Configuration

> Create your environment file by copying the example template. This `.env` file is shared by both the DDEV containers and the frontend:

 `cp backend/.env.example backend/.env`

> Note: When `NODE_ENV=production`, the frontend will automatically build static files into the public folder.

### 2. Start the ProjectConfigure

 `ddev start`

> Make sure the JavaScript modules folder node_modules exists in the frontend. If it doesn't or if dependencies aren't loading properly, run `ddev restart`.

### 3. Setup Local LLM Models `ddev ollama list`

> If llama3.2 is missing, pull and run the model in Docker by executing:

> `ddev ollama run llama3.2:latest`

> Expected output for ddev ollama list:

```
ddev ollama list
NAME                       ID              SIZE      MODIFIED
llama3.2:latest            a80c4f17acd5    2.0 GB    9 minutes ago
nomic-embed-text:latest    0a109f422b47    274 MB    9 minutes ago
```

### 4. Create Admin User

> Initialize a Django/Wagtail superuser account for backend access:

`ddev run-python manage.py createsuperuser`

### 5. Access the Application:

Once everything is up and running, you can access the project via the following links:
  > Backend: [Wagtail CMS Admin](https://cultural-bridge.ch/admin/)

  > Frontend: [Application Homepage](https://cultural-bridge.io/)

  > Testing Docs: [Backend Test Guide](backend/test.md)

---

## 🏗️ Architecture

### System Overview: [backend](backend/diagram.md), [frontend](frontend/diagram.md)

```mermaid
flowchart LR
    User((User))
    Admin((Admin))

    System[KulturBrück Platform]

    User --> System
    Admin --> System

    System --> Ollama[AI Engine]
    System --> External[Email / Services]
```

---

### Technical Architecture

```mermaid
flowchart LR
    User((Browser))

    Frontend[React SPA]
    Backend[Django API]

    DB[(PostgreSQL)]
    Redis[(Redis)]
    Celery[Workers]
    Ollama[AI Engine]

    User --> Frontend
    Frontend --> Backend

    Backend --> DB
    Backend --> Redis
    Backend --> Celery
    Backend --> Ollama
```

---

### Core Business Flow

```mermaid
flowchart LR
    UserA --> MatchEngine
    UserB --> MatchEngine

    MatchEngine --> Pair

    Pair --> Task
    Task --> Progress
    Progress --> Level
```

---

## 🗄️ Data Model (Simplified)

```mermaid
erDiagram
    USER ||--|| PROFILE : has
    USER ||--o{ USER_PAIR : joins
    USER_PAIR ||--o{ TASK : contains
    TASK ||--o{ COMMENT : has
```

---

## 🚀 Tech Stack

### Backend

* Wagtail CMS (Django)
* Celery
* PostgreSQL
* Redis
* Ollama (AI)

### Frontend

* React
* TypeScript
* Vite
* tailwindcss

### DevOps

* Docker
* DDEV
---

## 🤖 AI Integration (Ollama)

```bash
curl http://host.docker.internal:11434/api/generate -d '{
  "model": "llama3",
  "prompt": "Explain cultural exchange",
  "stream": false
}'
```

---

## 🌍 Internationalization

* Django i18n support
* Multi-language ready
* Easily extendable

---

## 🧪 Testing in frontend container

```bash
docker exec -it ddev-ffhs-django-react-frontend bash
npm test
```

---

## 🤝 Contributing

PRs are welcome!

1. Fork
2. Create branch
3. Commit
4. Push
5. Open PR

---

## 📄 License

[MIT License](LICENSE.txt)

---

## ✉️ Contact

* Xiaoling Peng
* [https://github.com/pengmaradi](https://github.com/pengmaradi)
* [pengmaradi@gmail.com](mailto:pengmaradi@gmail.com)
