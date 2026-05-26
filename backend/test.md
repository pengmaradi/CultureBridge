# Backend Testing & Debugging Guide

> This document provides essential commands for monitoring, database inspection, API testing, and running backend tests in the DDEV development environment.

## 1. Useful DDEV Commands

### Check Project Status

Get a detailed description of the currently running DDEV project:

```bash
ddev status
# Shortcut:
ddev st
```

### Mailpit (Email Testing)

Launch your browser to inspect outgoing emails captured by Mailpit:

`ddev mailpit`

## 2. Database Inspection

Connect to PostgreSQL, Run the psql client inside the database container:

`ddev psql`


Query Active User Pairs

Run a quick query via DDEV to check the matching status and active tasks for a specific user (e.g., lena):

```bash
ddev exec "psql -U db -d db -c \
      \"SELECT p.id, u_a.username, u_b.username as partner, \
      p.level, p.score, t.status \
      FROM matching_userpair p \
      JOIN auth_user u_a ON u_a.id = p.user_a_id \
      JOIN auth_user u_b ON u_b.id = p.user_b_id \
      LEFT JOIN tasks_task t ON t.pair_id = p.id AND t.status = 'active' \
      WHERE u_a.username = 'lena' OR u_b.username = 'lena';\""
```

## 3. API Examples & Testing

### User Registration

```bash
curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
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

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "anne",
        "email": "anne@example.com",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "fr",
        "learning_language": "de",
        "city": "Lausanne",
        "canton": "VD",
        "interests": "hiking,photography,music",
        "skills": "Français"
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "minimal_user",
        "email": "minimal@example.com",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "it",
        "city": "Lugano",
        "canton": "TI"
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "ghost_user",
        "email": "ghost@example.com",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "de",
        "learning_language": "fr",
        "city": "Basel",
        "canton": "BS",
        "interests": "",
        "skills": ""
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "elena_un",
        "email": "elena.petrova@un.org",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "en",
        "learning_language": "fr",
        "city": "Genève",
        "canton": "GE",
        "interests": "art,museums,literature,yoga",
        "skills": "English,Russian"
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "marcel",
        "email": "marcel.meier@ubs.com",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "de",
        "learning_language": "en",
        "city": "Zürich",
        "canton": "ZH",
        "interests": "fitness,reading,chess",
        "skills": "Deutsch,Finanz"
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "giulia",
        "email": "giulia.rossi@usi.ch",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "it",
        "learning_language": "fr",
        "city": "Lugano",
        "canton": "TI",
        "interests": "hiking,wine_tasting,traveling",
        "skills": "Italiano,Marketing"
      }' | python3 -m json.tool

curl -s -X POST https://cultural-bridge.ch/api/v2/users/register/ \
      -H "Content-Type: application/json" \
      -d '{
        "username": "pierre",
        "email": "pierre.dubois@epfl.ch",
        "password": "Test1234!",
        "password2": "Test1234!",
        "native_language": "fr",
        "learning_language": "de",
        "city": "Lausanne",
        "canton": "VD",
        "interests": "photography,cooking,cycling",
        "skills": "Français,Guitare"
      }' | python3 -m json.tool
```

### Get User JWT Token

```
TOKEN=$(curl -s -X POST https://cultural-bridge.ch/api/v2/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"anne","password":"Test1234!"}' \
| jq -r .access)
echo $TOKEN
```

### Request Password Reset

```
curl -s -X POST https://cultural-bridge.ch/api/v2/users/password-reset/ \
-H "Content-Type: application/json" \
-d '{"email":"lena@example.com"}' | python3 -m json.tool
```

### Flower (Celery Monitoring)

Access the Celery Flower dashboard via your local browser:

* 🌐 URL: [http://127.0.0.1:5555/](http://127.0.0.1:5555/)

### View Application Logs

Stream the main DDEV container logs in real-time:

`ddev logs -f`

### Celery Worker Logs

Monitor Celery worker tasks and logs:

`ddev exec --dir /var/www/html/backend .venv/bin/celery -A app worker -E --loglevel=info`

---

## 4. Django Backend Unit Tests

> A separate test database is used for automated testing,
> which is isolated from the production and development database.

* `ddev run-python manage.py test users.tests --verbosity=2`

* `ddev run-python manage.py test users.tests --verbosity=2 --keepdb --failfast`

* `ddev psql -U db -d test_db`

* `ddev run-python manage.py test community.tests --verbosity=2 --keepdb --failfast`

* `ddev run-python manage.py test community.tests.TaskMediaTest --verbosity=2 --keepdb --failfast`

* `ddev run-python manage.py test matching.tests.ProcessFeedbackCeleryTaskTest --verbosity=2 --keepdb --failfast`

---

### create a task

```bash
ddev run-python manage.py shell << 'EOF'
from matching.models import UserPair
from ai.task_generator import generate_task

pair = UserPair.objects.filter(status='active').first()
if not pair:
    print("❌ no active pair!")
else:
    print(f" Found active pair: {pair.id}")
    task = generate_task(pair)
    print(" create Task:", task)

    print("\n--- translations ---")
    if hasattr(task, "translations"):
        for trans in task.translations.all():
            print(f"[{trans.language_code.upper()}] title: {trans.title}")
            print(f"[{trans.language_code.upper()}] description: {trans.description}\n")
    else:
        print("EN:", getattr(task, 'content_en', getattr(task, 'title_en', 'no title')))
        print("DE:", getattr(task, 'content_de', getattr(task, 'title_de', 'kein Titel')))
EOF
```

* auto click like and comment testen

```bash
ddev exec --dir /var/www/html/backend .venv/bin/python manage.py shell -c "
from django.contrib.auth.models import User
from community.models import TaskPost, TaskLike, Comment
import random

users = list(User.objects.filter(is_active=True))
posts = TaskPost.objects.all()
print(f'Users: {len(users)}, Posts: {posts.count()}')

comments_data = [
    'Great cultural exchange!',
    'Sehr schöne Erfahrung!',
    'Expérience magnifique!',
    'Esperienza fantastica!',
    'Loved this activity!',
    'Looking forward to the next one.',
    'Danke für die schöne Zeit!',
    'Merci pour ce beau moment!',
]

for post in posts:
    for user in users:
        if random.random() > 0.5:
            like, created = TaskLike.objects.get_or_create(post=post, user=user)
            if created:
                post.likes_count += 1
    post.save(update_fields=['likes_count'])

    for user in random.sample(users, min(3, len(users))):
        if random.random() > 0.4:
            Comment.objects.get_or_create(
                post=post,
                user=user,
                defaults={'content': random.choice(comments_data)}
            )

print('Done! All posts updated.')
"
```
