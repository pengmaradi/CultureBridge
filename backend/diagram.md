# Backend Django + wagtail

## views

### users views

```mermaid
classDiagram
   class User {
       - id: int
       - username: str
       - email: str
       - password: str
       - is_active: bool
       + set_password(password: str)
   }

   class Profile {
       - id: int
       - user: User
       - bio: str
       - avatar: str
       + compute_user_embedding()
   }

   class RegisterSerializer {
       + is_valid(): bool
       + save(): User
   }

   class UserProfileSerializer {
       + data: dict
       + is_valid(): bool
       + save(): Profile
   }

   class RefreshToken {
       + for_user(user: User): RefreshToken
       - access_token: str
       - refresh_token: str
   }

   class RegisterView {
       + permission_classes: [AllowAny]
       + post(request: Request): Response
   }

   class LoginView {
       + permission_classes: [AllowAny]
       + post(request: Request): Response
   }

   class ProfileView {
       + permission_classes: [IsAuthenticated]
       + patch(request: Request): Response
       + get(request: Request): Response
   }

   class PasswordResetRequestView {
       + permission_classes: [AllowAny]
       + post(request: Request): Response
   }

   class PasswordResetConfirmView {
       + permission_classes: [AllowAny]
       + post(request: Request): Response
   }

   User "1" -- "1" Profile : has
   RegisterView "1" -- "*" User : creates
   LoginView "1" -- "*" User : authenticates
   ProfileView "1" -- "*" Profile : manages
   PasswordResetRequestView "1" -- "*" User : resets password for
   PasswordResetConfirmView "1" -- "*" User : confirms reset
   RegisterSerializer "1" -- "1" User : serializes
   UserProfileSerializer "1" -- "1" Profile : serializes
   RefreshToken "1" -- "1" User : generates tokens for

   class compute_user_embedding {
       + delay(profile_id: int)
   }

   class filter_profile_fields {
       + is_clean(): bool
       + field: str
   }

   class send_mail {
       + send_mail(subject: str, message: str, from_email: str, recipient_list: list, html_message: str)
   }

   RegisterView --> compute_user_embedding : uses
   ProfileView --> compute_user_embedding : uses
   PasswordResetRequestView --> send_mail : uses
   PasswordResetConfirmView --> send_mail : uses
   User --> PasswordResetRequestView : sends email to
   User --> PasswordResetConfirmView : confirms reset for
   Profile --> filter_profile_fields : filters
```

---


## AI

### task generaltor

```mermaid
graph TD
   A[generate_task] --> B[import httpx]
   A --> C[import os]
   A --> D[import json]
   A --> E[import logging]
   B --> F[httpx.post]
   F --> G[OLLAMA_BASE_URL]
   F --> H[OLLAMA_MODEL]
   F --> I[timeout]
   F --> J[json]
   F --> K[stream]
   G --> L[OLLAMA_BASE_URL]
   H --> M[OLLAMA_MODEL]
   J --> N[response]
   K --> O[False]
   N --> P[strip]
   P --> Q[start]
   P --> R[end]
   R --> S[load JSON]
   S --> T[data]
   T --> U[title]
   T --> V[description]
   T --> W[task_type]
   V --> X[what both users should do]
   W --> Y[task_type]
   Y --> Z[offline]
   Y --> AA[online]
   Z --> AB[offline]
   AA --> AC[online]
   E --> AD[logger.info]
   AD --> AE[data]
   E --> AF[logger.error]
   AF --> AG[e]
   AF --> AH[pair]
   AG --> AI[Error]
   AI --> AJ[default task]
   AJ --> AK[title]
   AJ --> AL[description]
   AJ --> AM[task_type]
   AK --> AN[Share something from your culture]
   AL --> AO[Send your partner a photo of something typical from your culture and explain it in their language.]
   AM --> AP[offline]
   AM --> AQ[online]
```
---

### feedback analyzer

```mermaid
sequenceDiagram
    participant OLLAMA as "Ollama API"
    participant FEEDBACK_ANALYZER as "Feedback Analyzer"
    participant TASK as "Task"
    participant FEEDBACKS as "Feedbacks"

    FEEDBACK_ANALYZER->>TASK: Get task details
    TASK->>FEEDBACK_ANALYZER: Task title and level
    FEEDBACK_ANALYZER->>FEEDBACKS: Get user feedbacks
    FEEDBACKS->>FEEDBACK_ANALYZER: List of feedbacks
    FEEDBACK_ANALYZER->>OLLAMA: Send feedbacks and task details to Ollama
    OLLAMA->>FEEDBACK_ANALYZER: AI response (JSON)
    FEEDBACK_ANALYZER->>FEEDBACK_ANALYZER: Analyze AI response
    FEEDBACK_ANALYZER->>TASK: Decide on next task based on AI response
    TASK->>FEEDBACK_ANALYZER: Task ID
    FEEDBACK_ANALYZER->>LOGGING: Log AI decision and score
```
---

## UML diagram for backend

### wagtail_hooks

```mermaid
classDiagram
   class SummaryItem {
       <<abstract>>
       +order: int
       +template_name: str
       +get_context_data(parent_context: dict): dict
   }

   class UserBanViewSet {
       -model: UserBan
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class UserProfileViewSet {
       -model: UserProfile
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class UserPairViewSet {
       -model: UserPair
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class TaskViewSet {
       -model: Task
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class FeedbackViewSet {
       -model: Feedback
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class CommentViewSet {
       -model: Comment
       -icon: str
       -menu_label: str
       -list_display: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class TaskMediaViewSet {
       -model: TaskMedia
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class ContentReportViewSet {
       -model: ContentReport
       -icon: str
       -menu_label: str
       -list_display: list
       -list_filter: list
       -search_fields: list
       -ordering: list
       -panels: list
   }

   class CultureBridgeGroup {
       -menu_label: str
       -menu_icon: str
       -menu_order: int
       -items: list
   }

   class CommunityMoodSummaryItem {
       +order: int
       +template_name: str
       +get_context_data(parent_context: dict): dict
   }

   SummaryItem <|-- CommunityMoodSummaryItem
   SnippetViewSet <|-- UserBanViewSet
   SnippetViewSet <|-- UserProfileViewSet
   SnippetViewSet <|-- UserPairViewSet
   SnippetViewSet <|-- TaskViewSet
   SnippetViewSet <|-- FeedbackViewSet
   SnippetViewSet <|-- CommentViewSet
   SnippetViewSet <|-- TaskMediaViewSet
   SnippetViewSet <|-- ContentReportViewSet
   SnippetViewSetGroup <|-- CultureBridgeGroup

   SummaryItem --> "*" Feedback : contains
   UserBanViewSet --> UserBan : model
   UserProfileViewSet --> UserProfile : model
   UserPairViewSet --> UserPair : model
   TaskViewSet --> Task : model
   FeedbackViewSet --> Feedback : model
   CommentViewSet --> Comment : model
   TaskMediaViewSet --> TaskMedia : model
   ContentReportViewSet --> ContentReport : model
   CultureBridgeGroup --> "*" SnippetViewSet : includes

   class UserBan {
       -user: User
       -banned_by: User
       -reason: str
       -created_at: datetime
   }

   class UserProfile {
       -user: User
       -is_active: bool
       -bio: str
       -city: str
       -canton: str
       -native_language: str
       -learning_language: str
       -interests: str
       -skills: str
       -needs: str
   }

   class UserPair {
       -user_a: User
       -user_b: User
       -level: str
       -score: float
       -status: str
       -created_at: datetime
   }

   class Task {
       -title: str
       -pair: UserPair
       -task_type: str
       -level: str
       -status: str
       -due_date: datetime
       -description: str
   }

   class Feedback {
       -user: User
       -task: Task
       -mood: float
       -next_type: str
       -comment: str
       -created_at: datetime
   }

   class Comment {
       -user: User
       -post: Content
       -content: str
       -parent: Comment
       -created_at: datetime
   }

   class TaskMedia {
       -preview: str
       -user: User
       -post: Content
       -media_type: str
       -caption: str
       -image: str
       -youtube_url: str
       -created_at: datetime
   }

   class ContentReport {
       -reporter: User
       -report_type: str
       -comment: Comment
       -media: TaskMedia
       -description: str
       -resolved: bool
       -created_at: datetime
   }

   class MenuItem {
       -menu_label: str
       -url: str
       -icon_name: str
       -order: int
   }

   MenuItem --> "register_admin_menu_item" hooks : registers
   UserBanViewSet --> "register_admin_urls" hooks : registers
   CultureBridgeGroup --> "construct_homepage_summary_items" hooks : registers
```

### feedback

```mermaid
classDiagram
   class Feedback {
       - task : Task
       - user : User
       - mood : int
       - next_type : str
       - comment : str
       - created_at : datetime
       + Meta
       + __str__() : str
   }

   class User {
       + username : str
       + feedbacks : Feedback[]
   }

   class Task {
       + feedbacks : Feedback[]
   }

   Feedback "1" -- "1" Task : task
   Feedback "1" -- "1" User : user


```

### community

```mermaid
classDiagram
 class Task {
   - task_id: int
   - title: str
   - description: str
   - due_date: datetime
   - status: str
 }

 class TaskPost {
   - task: Task
   - likes_count: int
   - created_at: datetime
   + __str__(): str
 }

 class TaskMedia {
   - MEDIA_TYPE_CHOICES: list
   - post: TaskPost
   - user: User
   - media_type: str
   - image: ImageField
   - youtube_url: str
   - caption: str
   - created_at: datetime
   + preview: str
   + youtube_embed_url(): str
   + __str__(): str
 }

 class TaskLike {
   - post: TaskPost
   - user: User
 }

 class Comment {
   - post: TaskPost
   - user: User
   - parent: Comment
   - content: str
   - created_at: datetime
   + __str__(): str
 }

 class ContentReport {
   - REPORT_TYPE_CHOICES: list
   - reporter: User
   - comment: Comment
   - media: TaskMedia
   - report_type: str
   - description: str
   - resolved: bool
   - created_at: datetime
   + __str__(): str
 }

 class UserBan {
   - user: User
   - reason: str
   - banned_by: str
   - created_at: datetime
   + __str__(): str
 }

 TaskPost "1" -- "1" Task : task
 TaskMedia "1" -- "1" TaskPost : post
 TaskMedia "1" -- "1" User : user
 TaskLike "1" -- "1" TaskPost : post
 TaskLike "1" -- "1" User : user
 Comment "1" -- "1" TaskPost : post
 Comment "1" -- "1" User : user
 Comment "*" -- "1" Comment : parent
 ContentReport "1" -- "1" User : reporter
 ContentReport "*" -- "1" Comment : comment
 ContentReport "*" -- "1" TaskMedia : media
 UserBan "1" -- "1" User : user
```

### matching

```mermaid
classDiagram
   class UserPair {
       - STATUS_CHOICES: list
       - user_a: User
       - user_b: User
       - status: str
       - level: int
       - score: float
       - created_at: DateTime
       - updated_at: DateTime
       + __str__(): str
       + get_partner(user: User): User
   }

   UserPair --> User : user_a
   UserPair --> User : user_b
   UserPair "1" -- "1" User : user_a
   UserPair "1" -- "1" User : user_b
   UserPair "1" -- "1" User : user_a
   UserPair "1" -- "1" User : user_b

```

### tasks.models

```mermaid
classDiagram
 class User {
   - id: int
   - username: str
   - password: str
 }

 class UserPair {
   - id: int
   - user1: User
   - user2: User
 }

 class Task {
   - id: int
   - pair: UserPair
   - title: str
   - description: str
   - task_type: str
   - level: int
   - status: str
   - due_date: datetime
   - created_at: datetime
   - updated_at: datetime
   + TYPE_CHOICES: List[str]
   + STATUS_CHOICES: List[str]
 }

 UserPair --> User : user1
 UserPair --> User : user2
 Task --> UserPair : pair

```

### users.models

```mermaid
classDiagram
   direction TB

   class UserProfile {
       +List~String~ interests
       +List~String~ skills
       +List~String~ languages
       +String location
       +int level
       +update()
   }

   class MatchingEngine {
       +Vector embeddings
       +float cosineSimilarity
       +matchUsers(User a, User b)
       +computeEmbedding(UserProfile profile)
   }

   class Task {
       <<abstract>>
       +int taskId
       +int level
       +String type
       +execute()
   }

   class OnlineTask {
       +String message
       +String voice
       +String photoShare
       +execute()
   }

   UserProfile --> "1" MatchingEngine : uses
   UserProfile --> "1" Task : implements
   Task <|-- OnlineTask : extends

```


```mermaid
classDiagram
    direction TB

    class User {
        +String username
        +String email
        +List~String~ interests
        +List~String~ skills
        +List~String~ languages
        +String location
        +int level
        +register()
        +updateProfile()
        +submitFeedback()
        +rematch()
    }

    class UserProfile {
        +List~String~ interests
        +List~String~ skills
        +List~String~ languages
        +String location
        +int level
        +update()
    }

    class MatchingEngine {
        +Vector embeddings
        +float cosineSimilarity
        +matchUsers(User a, User b)
        +computeEmbedding(UserProfile profile)
    }

    class Task {
        <<abstract>>
        +int taskId
        +int level
        +String type
        +execute()
    }

    class OnlineTask {
        +String message
        +String voice
        +String photoShare
        +execute()
    }

    class OfflineMeetup {
        +String venue
        +String activityType
        +Date meetTime
        +execute()
    }

    class OfflineActivity {
        +String cafe
        +String market
        +String cookTogether
        +execute()
    }

    class Feedback {
        +int mood
        +String preference
        +String comment
        +Date submitTime
    }

    class FeedbackAnalysis {
        +float score
        +String sentiment
        +String direction
        +analyze(Feedback feedback)
    }

    class ActivityResult {
        <<enumeration>>
        DeepenTask
        RepeatTask
        EndActivity
        RaiseLevel
        SameLevel
    }

    class ReMatchOption {
        +bool available
        +rematch()
    }

    %% Relationships
    User --> UserProfile : has
    User --> MatchingEngine : uses
    User --> Feedback : submits
    User --> ReMatchOption : can use

    MatchingEngine --> Task : generates

    Task <|-- OnlineTask : extends
    Task <|-- OfflineMeetup : extends

    OfflineMeetup --> OfflineActivity : includes

    Feedback --> FeedbackAnalysis : sent to
    FeedbackAnalysis --> ActivityResult : produces

    ActivityResult ..> Task : influences next
    ActivityResult ..> User : updates level

    %% Annotations
    note for User "User entity\nLevel 1-5"
    note for MatchingEngine "AI matching engine\nBased on embeddings\nCosine similarity"
    note for OnlineTask "Online task\nMessage·Voice·Photo sharing"
    note for OfflineMeetup "Offline meetup\nCafé·Market·Cook together"
    note for FeedbackAnalysis "AI feedback analysis\nScore·Sentiment·Direction"
    note for ActivityResult "Activity result\nDeepen/Repeat/End\nRaise level/Same level"
```

```mermaid
flowchart LR
    A[User Registration] --> B[AI Matching Engine]
    B --> C[Task Issued]
    C --> D{Task Type}
    D -->|Online| E[Message, Voice, Photo Share]
    D -->|Offline| F[Café, Market, Cook Together]
    E --> G[Both Users Submit Feedback]
    F --> G
    G --> H[AI Feedback Analysis]
    H --> I{Result Decision}
    I -->|Deepen Task| J[Continue Task]
    I -->|Repeat Task| J
    I -->|End Activity| K[Activity Ends]
    I -->|Raise Level| L[Level Up]
    I -->|Same Level| M[Same Level Rematch]
    J --> C
    L --> B
    M --> B
```
