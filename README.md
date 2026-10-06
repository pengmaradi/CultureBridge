# 🌉 KulturBrücke

> Connecting people through culture, language, and shared experiences.

---

## 🌟 What is KulturBrücke?

**KulturBrücke** is a cultural exchange platform that connects people based on shared interests, languages, and goals.

It enables users to:

It enables users to:
* 🌍 **Find cultural partners** based on smart criteria.
* 🗣 **Practice languages** in real-world scenarios.
* 🤝 **Collaborate** through guided, structured tasks.
* 🤖 **Get AI-powered assistance** during communication.

---

## 🎯 Problem & Solution

### ❌ Problem

* Language learning lacks real interaction
* Cultural exchange is fragmented
* No structured way to collaborate with strangers

### ✅ Solution

KulturBrücke introduces:
* A **Smart Matching System** to pair compatible learners.
* **Task-Based Interaction** providing structured milestones.
* **AI-Powered Support** for instant translation, explanation, and ice-breaking.

---

## ✨ Core Features

* **🔗 Smart Matching**: Automatically pair users by native/target languages, locations, and personal interests.
* **📋 Task-Based Collaboration**: Instead of standard endless chatting, users complete structured, meaningful tasks together.
* **🤖 Local AI Assistance**: Powered by Ollama (`llama3.2`), offering translation, contextual explanations, and conversation cues without external API costs.
* **🧩 Dynamic CMS Backend**: Integrated with Wagtail (Django), allowing administrators to seamlessly manage users, content, and system configurations.

---

## 🚀 Tech Stack

| Layer                         | Technologies                              |
|:------------------------------|:------------------------------------------|
| **Frontend**                  | React, TypeScript, Vite, Tailwind CSS     |
| **Backend**                   | Wagtail CMS (Django)                      |
| **Asynchronous Architecture** | Celery, Redis                             |
| **Database**                  | PostgreSQL                                |
| **Local AI Engine**           | Ollama                                    |
| **DevOps / Environment**      | Docker, DDEV                              |

---

## ⚡ Quick Start & Installation

 Follow these steps to set up and run the project locally.
 You need first docker and DDEV, you can find more information about DDEV [here](https://ddev.readthedocs.io/en/stable/).

### 1. Environment Configuration

Create your local environment file by copying the template. This `.env` file is utilized by both the DDEV containers and the frontend:

 ```bash
 cp backend/.env.example backend/.env
 ```

> 💡 Pro Tip: When NODE_ENV=production, the frontend automatically builds static production assets directly into the public folder.

### 2. Start the Application

 `ddev start`

> Note: Ensure the `node_modules` folder exists in your frontend workspace. If dependencies fail to load or the container behaves unexpectedly, run `ddev restart`.

> ⚠️ Troubleshooting Frontend 502 Bad Gateway::
> If the frontend returns a 502 Bad Gateway error, start the frontend service manually:
> `ddev exec .ddev/frontend-start.sh`


### 3. Setup Local LLM Models

Verify that the required local AI models are loaded within your environment:
```bash
ddev ollama list
```
> If llama3.2 or the embedding models are missing, pull them into the Docker container by running:

```bash
ddev ollama run llama3.2:latest
ddev ollama run nomic-embed-text:latest
```

> Expected verification output:

```code
ddev ollama list
NAME                       ID              SIZE      MODIFIED
llama3.2:latest            a80c4f17acd5    2.0 GB    n minutes ago
nomic-embed-text:latest    0a109f422b47    274 MB    n minutes ago
```

### 4. Create Admin User

Initialize a Django/Wagtail superuser account to access the administration panel:

```bash
ddev run-python manage.py createsuperuser
```

### 5. Application Access Entrypoints

Once all containers are successfully running, access the project via:

  > ⚙️ Backend Admin (Wagtail CMS): [https://cultural-bridge.ch/admin/](https://cultural-bridge.ch/admin/)

  > 🖥️ Frontend App: [https://cultural-bridge.io](https://cultural-bridge.io/)

  > 🔐 Testing & API Docs: [Backend Test Guide](backend/test.md)

---

## 🏗️ Architecture

### System Overview

For granular breakdowns, see: [backend architecture](backend/diagram.md), [frontend architecture](frontend/diagram.md)

```mermaid
flowchart LR
    User((User))
    Admin((Admin))

    System[KulturBrücke Platform]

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

## 🤖 AI Integration (Ollama)

```bash
ddev exec curl http://ollama:11434/api/generate -d '{
  "model": "llama3.2",
  "prompt": "Explain cultural exchange",
  "stream": false
}'
```

---

## 🌍 Internationalization (i18n)

* Full runtime localization utilizing Django's native i18n framework.
* Multi-language middleware pre-configured for global scale.
* Extensible locale dictionaries located in the backend translation schemas.

---


## 🤝 Contributing

Contributions make the open-source community an amazing place to learn, inspire, and create.

1. Fork the Project.
2. Create your Feature Branch (git checkout -b feature/AmazingFeature).
3. Commit your Changes (git commit -m 'Add some AmazingFeature').
4. Push to the Branch (git push origin feature/AmazingFeature).
5. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See [LICENSE.txt](LICENSE.txt) for more information.


---

## ✉️ Contact

* Maintainer: Xiaoling Peng
* GitHub: [@pengmaradi](https://github.com/pengmaradi)
* Email: [pengmaradi@gmail.com](mailto:pengmaradi@gmail.com)
