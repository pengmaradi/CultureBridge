# Project KulturBrück

## 🌟 Project Overview

KulturBrück is a platform designed to connect people through shared cultural interests. It facilitates language exchange, skill sharing, and community building.

## ✨ Key Features

*   User registration and profile management
*   Cultural interest matching
*   Task management for cultural exchange
*   AI integration (Ollama) for language support and content generation
*   Dynamic content pages powered by Wagtail CMS

## 🚀 Technologies Used

*   **Backend:** Django, Wagtail CMS, Python, Celery, PostgreSQL, Redis, Ollama
*   **Frontend:** React, TypeScript, Vite, Node.js
*   **Development Environment:** DDEV, Docker

## 🏗️ Architecture

### System Overview

```mermaid
flowchart LR
    User((User))
    Admin((Admin))

    System[KulturBrück Platform]

    User -->|Use platform| System
    Admin -->|Manage content| System

    System -->|AI requests| Ollama[Ollama API]
    System -->|Email / Notification| External[External Services]
```

### Technical Architecture

```mermaid
flowchart LR
    User((Browser))

    Frontend[React + Vite SPA]
    Backend[Django + Wagtail API]

    DB[(PostgreSQL)]
    Redis[(Redis)]
    Celery[Celery Worker]
    Ollama[Ollama AI]

    User --> Frontend
    Frontend -->|REST API| Backend

    Backend --> DB
    Backend --> Redis
    Backend --> Celery
    Celery --> Redis

    Backend --> Ollama
```

### Deployment

```mermaid
flowchart TD
    subgraph Local Dev
        DDEV
        Docker
        FrontendDev[Vite Dev Server]
        BackendDev[Django App]
    end

    subgraph Production
        Nginx
        BackendProd[Django + Gunicorn]
        DB[(PostgreSQL)]
        Redis[(Redis)]
        Celery[Celery Workers]
        Ollama[AI Service]
    end

    User --> Nginx
    Nginx --> BackendProd

    BackendProd --> DB
    BackendProd --> Redis
    BackendProd --> Celery
    BackendProd --> Ollama
```

### Database Design

```mermaid
flowchart TD
    subgraph Local Dev
        DDEV
        Docker
        FrontendDev[Vite Dev Server]
        BackendDev[Django App]
    end

    subgraph Production
        Nginx
        BackendProd[Django + Gunicorn]
        DB[(PostgreSQL)]
        Redis[(Redis)]
        Celery[Celery Workers]
        Ollama[AI Service]
    end

    User --> Nginx
    Nginx --> BackendProd

    BackendProd --> DB
    BackendProd --> Redis
    BackendProd --> Celery
    BackendProd --> Ollama
```

### Core Business Flow

```mermaid
flowchart LR
    UserA --> MatchEngine[Matching Engine]
    UserB --> MatchEngine

    MatchEngine --> Pair[UserPair Created]

    Pair --> TaskAssign[Task Assignment]

    TaskAssign --> TaskProgress[Task Progress]

    TaskProgress --> Score[Score / Level Up]

    Score --> Pair
```


## 🛠️ Getting Started

### Prerequisites

Make sure you have installed:
*   [DDEV](https://ddev.readthedocs.io/en/stable/users/install/ddev-installation/)
*   [Node.js & npm](https://nodejs.org/en/download/)
*   [Ollama](https://docs.ollama.com/)

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [your-repo-url]
    cd kulturbrueck
    ```
2.  **Start DDEV:**
    ```bash
    ddev start
    ```
3.  **Install Frontend Dependencies:**
    ```bash
    cd frontend
    npm install
    ```
4.  **Initial Backend Setup:**

   1. Clear all data

    ```
    ddev exec "psql -U db -d db -c \"
    TRUNCATE TABLE
      community_taskmedia,
      community_tasklike,
      community_comment,
      community_taskpost,
      feedback_feedback,
      tasks_task,
      matching_userpair,
      users_userprofile,
      auth_user
    RESTART IDENTITY CASCADE;
    \""
    ```

   2. Create superuser

       ```
       ddev exec --dir /var/www/html/backend \
       .venv/bin/python manage.py createsuperuser
       ```
   3. Create root page

    ```
    ddev exec --dir /var/www/html/backend .venv/bin/python manage.py shell -c "
    from wagtail.models import Page, Site
    from django.contrib.contenttypes.models import ContentType

    # root page
    root = Page.objects.filter(depth=1).first()
    if not root:
        root = Page.add_root(title='Root', slug='root')
        print('Root page created')
    else:
        print('Root exists:', root)

    # 检查 Site
    site = Site.objects.first()
    if not site:
        home = Page.objects.filter(depth=2).first()
        if not home:
            home = root.add_child(title='Home', slug='home')
        Site.objects.create(
            hostname='cultural-bridge.io',
            root_page=home,
            is_default_site=True
        )
        print('Site created')
    else:
        print('Site exists:', site)
    "
    ```

    ```
    curl -s -X POST https://cultural-bridge.io/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "lena",
        "email": "lena@example.com",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "de",
        "city": "Bern",
        "canton": "BE",
        "interests": "hiking,cooking,photography",
        "skills": "Deutsch"
      }' | python3 -m json.tool
    ```

    ```
    ddev exec "psql -U db -d db -c \
      \"SELECT p.id, u_a.username, u_b.username as partner, \
      p.level, p.score, t.title, t.status \
      FROM matching_userpair p \
      JOIN auth_user u_a ON u_a.id = p.user_a_id \
      JOIN auth_user u_b ON u_b.id = p.user_b_id \
      LEFT JOIN tasks_task t ON t.pair_id = p.id AND t.status = 'active' \
      WHERE u_a.username = 'lena' OR u_b.username = 'lena';\""
    ```

### Running the Project

1.  **Start Backend Services (DDEV):**
    ```bash
    ddev start
    ```
    *   To monitor background services:
        ```bash
        ddev exec "supervisorctl status"
        ```
    *   To start Celery (for background tasks):
        ```bash
        ddev exec "supervisorctl start webextradaemons:celery"
        ```
    *   To start Flower (Celery monitoring UI, accessible at [localhost:5555](http://localhost:5555)):
        ```bash
        ddev exec "supervisorctl start webextradaemons:flower"
        ```
    *   To run Celery in the foreground for debugging:
        ```bash
        ddev ssh
        cd backend && .venv/bin/celery -A app worker -l info
        # Press Ctrl+C to exit
        exit
        ```

2.  **Start Frontend Development Server:**
    ```bash
    cd frontend
    npm run dev
    ```
    The frontend will typically be available at `http://localhost:5173` (or similar, as indicated by Vite).


### 🔐User Management API

*   **Register a new user:**
```
curl -s -X POST https://cultural-bridge.io/api/v2/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "usera",
    "email": "usera@example.com",
    "password": "Test1234!",
    "password2": "Test1234!",
    "native_language": "de",
    "learning_language": "",
    "city": "Cham",
    "canton": "ZG",
    "interests": "php, python, java, javascript, C, C++",
    "skills": "php, python, java, javascript, C, C++",
    "needs": "music, art"
  }' | python3 -m json.tool
```

*   **Retrieve user token (login):**

```
TOKEN=$(curl -s -X POST https://cultural-bridge.io/api/v2/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"anne","password":"Test1234!"}' \
| jq -r .access)
echo $TOKEN
```

*   **Reset user password:**
```
curl -s -X POST https://cultural-bridge.io/api/v2/users/password-reset/ \
-H "Content-Type: application/json" \
-d '{"email":"jonas@test.io"}' | python3 -m json.tool
```

### Wagtail CMS Content Structure & Rendering


## 🤖 Ollama Integration

### Test in DDEV

*   **Check available models:**
    ```bash
    curl http://host.docker.internal:11434/api/tags
    ```
*   **Generate text with a model:**

```test generate
curl http://host.docker.internal:11434/api/generate -d '{
  "model": "llama3:latest",
  "prompt": "what is weixin？",
  "stream": false
}'
```

### Test Ollama in Python

*   **Stream generation test:**

```stream_generate
import requests
import json

def stream_generate(prompt, model="llama3:latest"):
    response = requests.post(
        "http://host.docker.internal:11434/api/generate",
        json={"model": model, "prompt": prompt, "stream": True},
        stream=True
    )

    for line in response.iter_lines():
        if line:
            data = json.loads(line)
            if 'response' in data:
                print(data['response'], end='', flush=True)
            if data.get('done'):
                print()
                break

# output stream
stream_generate("详细解释 MongoDB 和 Redis 的区别")
```

*   **Chat with context (dialog):**

```chat_with_context
import requests
import json

def chat_with_context():
    """more chat"""
    context = []

    while True:
        user_input = input("\nYou: ")
        if user_input.lower() in ['exit', 'quit']:
            break

        # user information
        context.append({"role": "user", "content": user_input})

        response = requests.post(
            "http://host.docker.internal:11434/api/chat",
            json={
                "model": "llama3:latest",
                "messages": context,
                "stream": False
            }
        )

        if response.status_code == 200:
            assistant_msg = response.json()['message']['content']
            print(f"AI: {assistant_msg}")
            context.append({"role": "assistant", "content": assistant_msg})

# run chat
chat_with_context()
```

*   **Model speed benchmark:**

```benchmark_model
import time
import requests

def benchmark_model(model="llama3:latest", prompt="explain the database"):
    """model speed"""
    start_time = time.time()

    response = requests.post(
        "http://host.docker.internal:11434/api/generate",
        json={
            "model": model,
            "prompt": prompt,
            "stream": False
        }
    )

    elapsed = time.time() - start_time
    result = response.json()

    print(f"model: {model}")
    print(f"response: {elapsed:.2f} s")
    print(f"Response length: {len(result['response'])} character")
    print(f"Evaluation time: {result.get('eval_duration', 0) / 1e9:.2f} s")

    return result['response']

# Testing different models
benchmark_model("deepseek-coder-v2:16b", "What is the CAP theorem?")
benchmark_model("llama3:latest", "What is the CAP theorem?")
```

## 🌍 Internationalization (i18n)

*   **Generate `.po` files:**
    ```bash
    .venv/bin/python manage.py makemessages -a
    ```
*   **Compile `.mo` files:**
    ```bash
    .venv/bin/python manage.py compilemessages
    ```

*   **Translate in Python:**

```
from django.utils.translation import gettext_lazy as _

class UserPair(models.Model):
    status = models.CharField(
        max_length=20,
        choices=[
            ("active", _("Active")),
            ("completed", _("Completed")),
        ]
    )
```

*   **Use translation in Django Templates:**
```
{% load i18n %}

<h1>{% trans "UserPair Dashboard" %}</h1>
```



### 🧩 Wagtail Rendering Logic

```HTML
{% for block in page.blocks.all %}
    {% include "blocks/"|add:block.type|add:".html" with data=block.data %}
{% endfor %}
```

blocks/hero.html
```HTML
<section class="hero">
  <h1>{{ data.title }}</h1>
  <p>{{ data.subtitle }}</p>
  <img src="{{ data.image }}">
</section>
```

## 🧪 Frontend Testing

`npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @types/jsdom`

option `npm install -D @testing-library/user-event`

```vite.config.ts
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
```

*   **Run tests:**
    ```bash
    npx vitest --ui
    # or
    npm test
    ```


## 🤝 Contributing

We welcome contributions to KulturBrück! To contribute:
1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/your-feature-name`).
3.  Make your changes and commit them (`git commit -m 'Add new feature'`).
4.  Push to the branch (`git push origin feature/your-feature-name`).
5.  Open a Pull Request.


## 📄 License

MIT License - see [LICENSE.md](LICENSE.md)

## ✉️ Contact

*   **Developer:** Xiaoling Peng
*   **GitHub:** https://github.com/pengmaradi
*   **Email:** pengmaradi@gmail.com
