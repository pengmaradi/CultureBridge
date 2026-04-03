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

### DevOps

* Docker
* DDEV

---

## ⚡ Quick Start

```bash
git clone [your-repo-url]
cd kulturbrueck
ddev start
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 API Example

```bash
curl -X POST https://cultural-bridge.io/api/v2/users/register/ \
-H "Content-Type: application/json" \
-d '{
  "username": "user1",
  "email": "user1@example.com",
  "password": "Test1234!"
}'
```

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

## 🧪 Testing

```bash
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
