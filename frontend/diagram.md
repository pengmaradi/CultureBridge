
### App.tsx

```mermaid
graph TD;
   A["RegisterPage"] -->|"Register"| B["/register"]
   C["LoginPage"] -->|"Login"| D["/login"]
   E["ForgotPasswordPage"] -->|"Forgot Password"| F["/forgot-password"]
   G["ResetPasswordPage"] -->|"Reset Password"| H["/reset-password/:uid/:token"]
   I["DashboardPage"] -->|"Dashboard"| J["/"]
   K["TaskPage"] -->|"Task"| L["/tasks/:taskId"]
   M["FeedbackPage"] -->|"Feedback"| N["/tasks/:taskId/feedback"]
   O["ProfilePage"] -->|"Profile"| P["/profile"]
   Q["MatchesPage"] -->|"Matches"| R["/matches"]
   S["CommunityPage"] -->|"Community"| T["/community"]
   U["Navigate"] -->|"404"| V["/"]
   A -->|"Unprotected"| B
   C -->|"Unprotected"| D
   E -->|"Unprotected"| F
   G -->|"Unprotected"| H
   I -->|"Protected"| J
   K -->|"Protected"| L
   M -->|"Protected"| N
   O -->|"Protected"| P
   Q -->|"Protected"| R
   S -->|"Protected"| T
   V -->|"404"| J
```
---

### api/auth.ts

```mermaid
graph TD
   A["auth.ts"]
   B["client.post('/users/register/', data)"]
   C["client.post('/users/login/', { username, password })"]
   D["client.get('/users/profile/')"]
   E["client.patch('/users/profile/', data)"]
   F["client.post('/users/password-reset/', { email })"]
   G["client.post('/users/password-reset/confirm/', data)"]
   H["client.post(`/users/auth/${provider}/`, { code, redirect_uri: redirectUri })"]
   A --> B
   A --> C
   A --> D
   A --> E
   A --> F
   A --> G
   A --> H
```
---

### pages/TaskPage.tsx

```mermaid
graph TD
 A["TaskPage"]
 B["useParams"]
 C["useState"]
 D["useEffect"]
 E["getMyTasks"]
 F["setTask"]
 G["setLoading"]
 H["Link"]
 I["useParams"]
 J["useState"]
 K["useEffect"]
 L["getMyTasks"]
 M["setTask"]
 N["setLoading"]
 O["Link"]
 P["/"]
 Q["/tasks/:taskId/feedback"]
 R["Loading..."]
 S["Task not found."]
 T["TaskPage UI"]
 U["Back to dashboard"]
 V["Level {task.level}"]
 W["task_type"]
 X["partner"]
 Y["title"]
 Z["description"]
 AA["Task completed — submit feedback"]

 A --> B
 A --> C
 A --> D
 A --> H
 A --> I
 A --> J
 A --> K
 A --> L
 A --> M
 A --> N
 A --> O
 B --> taskId
 C --> task
 D --> E
 D --> F
 D --> G
 E --> res
 F --> found
 G --> loading
 H --> P
 I --> taskId
 J --> task
 K --> L
 K --> M
 K --> N
 L --> res
 M --> found
 N --> loading
 O --> Q
 R --> A
 S --> A
 T --> U
 T --> V
 T --> W
 T --> X
 T --> Y
 T --> Z
 T --> AA
 U --> P
 V --> A
 W --> A
 X --> A
 Y --> A
 Z --> A
 AA --> Q
```
---

