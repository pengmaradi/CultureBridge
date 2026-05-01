### 🔐 API Example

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
```

---

```bash
ddev exec "psql -U db -d db -c \
      \"SELECT p.id, u_a.username, u_b.username as partner, \
      p.level, p.score, t.title, t.status \
      FROM matching_userpair p \
      JOIN auth_user u_a ON u_a.id = p.user_a_id \
      JOIN auth_user u_b ON u_b.id = p.user_b_id \
      LEFT JOIN tasks_task t ON t.pair_id = p.id AND t.status = 'active' \
      WHERE u_a.username = 'lena' OR u_b.username = 'lena';\""
```

---

get a user token

```
TOKEN=$(curl -s -X POST https://cultural-bridge.ch/api/v2/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"anne","password":"Test1234!"}' \
| jq -r .access)
echo $TOKEN
```

---

reset password

```
curl -s -X POST https://cultural-bridge.ch/api/v2/users/password-reset/ \
-H "Content-Type: application/json" \
-d '{"email":"jonas@test.io"}' | python3 -m json.tool
```

---

## test

> A separate test database is used for automated testing,
> which is isolated from the production and development database.

`ddev exec --dir /var/www/html/backend .venv/bin/python manage.py test users.tests --verbosity=2`
`ddev exec --dir /var/www/html/backend .venv/bin/python manage.py test users.tests --verbosity=2 --keepdb --failfast`

`ddev psql -U db -d test_db`

`ddev exec --dir /var/www/html/backend .venv/bin/python manage.py test community.tests --verbosity=2 --keepdb --failfast`

* test class
`ddev exec --dir /var/www/html/backend .venv/bin/python manage.py test community.tests.TaskMediaTest --verbosity=2 --keepdb --failfast`

---

