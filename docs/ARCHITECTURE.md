# MathSutra — Living Technical Architecture & Implementation Documentation

> **Living Document Rule:** Update this file whenever a user story adds, modifies, or removes database tables, Flyway migrations, Spring Boot classes/methods, REST API endpoints, or Angular routes/services/components. Record each change in [Section 8 — User Story Changelog](#8-user-story-changelog).

---

## 1. Client–Server Architecture

```mermaid
flowchart LR
    subgraph Client["Browser (Client Tier)"]
        UI["Angular 19 SPA\n(Standalone + Signals + KaTeX)\nhttp://localhost:4200"]
        Guards["Route Guards\nauthGuard / adminGuard"]
        Int["authInterceptor\nAttaches Bearer JWT"]
        LS[("localStorage\nmathsutra_token\nmathsutra_user")]
    end

    subgraph Server["Spring Boot 3.3.5 API (http://localhost:8080)"]
        CORS["CORS Filter\n(SecurityConfig)"]
        JWT["JwtAuthenticationFilter\n(OncePerRequestFilter)"]
        Sec["SecurityFilterChain\n(Stateless RBAC)"]
        Ctrl["REST Controllers\n/api/v1/**"]
        Svc["Service Layer\n@Transactional Business Logic"]
        Repo["Spring Data JPA\nRepositories"]
        Exc["GlobalExceptionHandler\nApiResponse<T> Envelope"]
        Fly["Flyway Runner\nV1__init_schema.sql\nV2__seed_data.sql"]
    end

    subgraph DB["Persistence Tier"]
        Pool["HikariCP Pool\n(max: 15, min-idle: 5)"]
        MySQL[("MySQL 8.0 InnoDB\nmathsutra_db\nutf8mb4_unicode_ci")]
    end

    UI --> Guards
    UI --> Int
    Int <--> LS
    Int -->|"HTTP/JSON"| CORS
    CORS --> JWT --> Sec --> Ctrl
    Ctrl --> Svc --> Repo --> Pool --> MySQL
    Fly --> MySQL
    Ctrl -.->|"Exceptions"| Exc
```

### Runtime & Dev Routing Topology
| Mode | Frontend URL | API Base URL | How Requests Reach Spring Boot |
| --- | --- | --- | --- |
| Local Dev (`environment.ts`) | `http://localhost:4200` | `http://localhost:8080/api/v1` | Direct CORS request (`Access-Control-Allow-Origin: http://localhost:4200`) |
| Dev Proxy (`angular.json` + `proxy.conf.json`) | `http://localhost:4200` | `/api/v1` | Proxied by Angular dev server to `http://localhost:8080` |
| Production (`environment.prod.ts`) | Same origin | `/api/v1` | Reverse proxy (Nginx / Load Balancer) routes `/api/**` to backend |

### Core Architectural Flows

#### A. Authentication (Register / Login / Protected Call)
```mermaid
sequenceDiagram
    participant U as Student Browser
    participant A as AuthService (Angular)
    participant I as authInterceptor
    participant C as AuthController
    participant S as AuthService (Spring)
    participant J as JwtService
    participant D as MySQL users

    U->>A: submit(email, password)
    A->>C: POST /api/v1/auth/login
    C->>S: login(LoginRequest)
    S->>D: AuthenticationManager -> CustomUserDetailsService
    D-->>S: BCrypt password match + Role
    S->>J: generateToken(user) [HS256, 24h]
    J-->>S: signed JWT
    S-->>C: AuthResponse(token, expiresInMs, UserDto)
    C-->>A: 200 ApiResponse<AuthResponse>
    A->>A: Save token & user in localStorage + update currentUser signal
    U->>I: Request /api/v1/progress/dashboard
    I->>I: Attach Header Authorization: Bearer <token>
    I-->>C: Forward authenticated request
```

#### B. Study Note Reading & KaTeX Rendering
```mermaid
sequenceDiagram
    participant R as NoteReaderComponent
    participant CS as CatalogService
    participant CC as CatalogController
    participant SV as CatalogService (Spring)
    participant DB as MySQL study_notes
    participant M as MathTextComponent (KaTeX)

    R->>CS: getNoteBySlug(slug)
    CS->>CC: GET /api/v1/notes/{slug}
    CC->>SV: getNoteBySlug(slug) [@Transactional]
    SV->>DB: findBySlugAndPublishedTrue(slug)
    SV->>DB: Increment view_count + save(note)
    SV-->>CC: StudyNoteDetailDto
    CC-->>R: ApiResponse<StudyNoteDetailDto>
    R->>M: Pass contentMd & formulaSheetMd
    M->>M: Extract $$...$$ / $...$ -> KaTeX HTML -> Escape text -> Markdown tags -> Reinsert KaTeX
    M-->>R: Safe HTML rendered with formulas
```

#### C. CBT-Style MCQ Quiz Attempt & Evaluation
```mermaid
sequenceDiagram
    participant Q as McqPracticeComponent
    participant QS as QuizService (Angular)
    participant QC as QuizController
    participant SV as QuizService (Spring)
    participant DB as MySQL mcq_questions / quiz_attempts

    Q->>QS: getMcqsByChapter(chapterId)
    QS->>QC: GET /api/v1/mcqs/chapter/{chapterId}
    QC->>SV: getMcqsByChapter(chapterId)
    SV->>DB: findWithChapterByChapterId(chapterId)
    SV-->>Q: List<McqPublicDto> (correctOption & explanation HIDDEN)
    Q->>Q: Start live timer, track answers & markedForReview signals
    Q->>QS: submitQuiz({chapterId, answers, timeSpentSeconds})
    QS->>QC: POST /api/v1/quizzes/submit
    QC->>SV: submitQuiz(req, authenticatedEmail)
    SV->>DB: Load McqQuestion entities with correctOption & explanation
    SV->>SV: Compare answers, compute scorePercent
    opt User is authenticated
        SV->>DB: Persist QuizAttempt row
    end
    SV-->>Q: QuizResultDto (score, reviews[], explanations[], savedToAccount)
```

---

## 2. Database Layer (MySQL 8 + Flyway)

**Strict Policy:** No H2 in-memory database is used anywhere. Hibernate runs with `spring.jpa.hibernate.ddl-auto=validate`, meaning the database schema is owned exclusively by **Flyway** (`backend/src/main/resources/db/migration/`).

### Entity–Relationship Diagram

```mermaid
erDiagram
    class_levels ||--o{ chapters : "contains"
    chapters ||--o{ study_notes : "has"
    chapters ||--o{ video_lessons : "has"
    chapters ||--o{ mcq_questions : "has"
    chapters ||--o{ quiz_attempts : "evaluated on"
    users ||--o{ quiz_attempts : "submits"
    users ||--o{ user_bookmarks : "saves"

    users {
        BIGINT id PK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR role
        VARCHAR target_class_code
        VARCHAR phone
        BOOLEAN enabled
        TIMESTAMP created_at
    }
    class_levels {
        BIGINT id PK
        VARCHAR code UK
        VARCHAR label
        VARCHAR roman_label
        VARCHAR grade_group
        VARCHAR tagline
        VARCHAR accent_color
        INT display_order
    }
    chapters {
        BIGINT id PK
        BIGINT class_level_id FK
        VARCHAR slug UK
        VARCHAR title
        VARCHAR summary
        INT chapter_number
        VARCHAR board_tag
        BOOLEAN is_featured
        TIMESTAMP created_at
    }
    study_notes {
        BIGINT id PK
        BIGINT chapter_id FK
        VARCHAR title
        VARCHAR slug UK
        VARCHAR summary
        LONGTEXT content_md
        TEXT formula_sheet_md
        VARCHAR pdf_url
        INT read_time_minutes
        BIGINT view_count
        BOOLEAN published
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    video_lessons {
        BIGINT id PK
        BIGINT chapter_id FK
        VARCHAR title
        VARCHAR description
        VARCHAR instructor_name
        VARCHAR video_url
        VARCHAR thumbnail_url
        INT duration_minutes
        BOOLEAN is_sample
        BIGINT view_count
        TIMESTAMP created_at
    }
    mcq_questions {
        BIGINT id PK
        BIGINT chapter_id FK
        TEXT question_text
        VARCHAR option_a
        VARCHAR option_b
        VARCHAR option_c
        VARCHAR option_d
        VARCHAR correct_option
        TEXT explanation
        VARCHAR difficulty
        INT marks
        TIMESTAMP created_at
    }
    quiz_attempts {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT chapter_id FK
        INT total_questions
        INT correct_count
        DOUBLE score_percent
        INT time_spent_seconds
        TIMESTAMP submitted_at
    }
    user_bookmarks {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR item_type
        BIGINT item_id
        VARCHAR item_title
        VARCHAR item_subtitle
        VARCHAR item_link
        TIMESTAMP created_at
    }
    hero_banners {
        BIGINT id PK
        VARCHAR badge_text
        VARCHAR headline
        VARCHAR highlight_pill
        VARCHAR subtitle
        VARCHAR price_label
        VARCHAR cta_label
        VARCHAR cta_link
        VARCHAR theme_variant
        INT display_order
        BOOLEAN active
    }
    lead_inquiries {
        BIGINT id PK
        VARCHAR student_name
        VARCHAR phone
        VARCHAR class_code
        VARCHAR message
        VARCHAR status
        TIMESTAMP created_at
    }
```

### Migrations Summary
- **`V1__init_schema.sql`**: Creates all 10 InnoDB tables with `utf8mb4_unicode_ci`, foreign keys with `ON DELETE CASCADE`, unique keys (`uk_users_email`, `uk_class_levels_code`, `uk_chapters_slug`, `uk_study_notes_slug`, `uk_user_bookmark`), and secondary indexes (`idx_users_role`, `idx_class_levels_order`, `idx_chapters_class_order`, `idx_study_notes_chapter`, `idx_video_lessons_chapter`, `idx_mcq_chapter`, `idx_attempt_user_date`, `idx_inquiries_status`).
- **`V2__seed_data.sql`**: Seeds:
  - `3` Hero banners (`BOARD 2027 SPECIAL`, `FOUNDATION BATCH`, `PRACTICE ENGINE`)
  - `8` Class levels (`class-5` through `class-12`) grouped into Foundation (V–VIII), Board Prep (IX–X), Senior Secondary (XI–XII)
  - `16` Chapters (2 per class)
  - `10` Study notes with full Markdown + LaTeX equations & formula sheets
  - `10` Sample video lessons (placeholder YouTube embed URLs — replace via Admin CMS)
  - `23` MCQ questions with step-by-step LaTeX explanations across Class V–XII

---

## 3. Backend Layer — Class & Method Logic (`backend/src/main/java/com/mathsutra/`)

### 3.1 Configuration & Security
| Class | Method | Logic |
| --- | --- | --- |
| `MathSutraApplication` | `main(String[] args)` | Bootstraps Spring Boot auto-configuration, Flyway, JPA, and Tomcat on `${SERVER_PORT:8080}`. |
| `SecurityConfig` | `securityFilterChain(HttpSecurity)` | Disables CSRF (stateless API), enables CORS, sets `SessionCreationPolicy.STATELESS`, permits public `auth/register`, `auth/login`, catalog `GET` endpoints, `POST /quizzes/submit`, `POST /inquiries`, actuator health/info, and Swagger UI. Requires `ROLE_ADMIN` for `/api/v1/admin/**` and authentication for all remaining routes (e.g., `/api/v1/progress/**`, `/api/v1/auth/me`). Registers `JwtAuthenticationFilter` before `UsernamePasswordAuthenticationFilter`. |
| `SecurityConfig` | `corsConfigurationSource()` | Parses comma-separated `app.cors.allowed-origins` (`http://localhost:4200,http://127.0.0.1:4200`), permits `GET, POST, PUT, PATCH, DELETE, OPTIONS`, headers `Authorization, Content-Type, Accept`, and credentials. |
| `SecurityConfig` | `passwordEncoder()` | Returns `BCryptPasswordEncoder`. |
| `SecurityConfig` | `authenticationManager(...)` | Exposes Spring's `AuthenticationManager` for credential verification during login. |
| `JwtService` | `generateToken(User)` | Builds HS256 JWT with `subject=email`, claims `uid` & `role`, `issuedAt`, and `expiration` (`app.jwt.expiration-ms`, default 24h). Signing key decoded from Base64 `app.jwt.secret`. |
| `JwtService` | `extractEmail(String)` | Verifies signature and returns JWT `subject`. |
| `JwtService` | `isValid(String)` | Parses token claims and checks `expiration.after(new Date())`; returns `false` on any parse/signature error. |
| `CustomUserDetailsService` | `loadUserByUsername(String)` | Loads `User` case-insensitively by email; maps `Role` to `ROLE_STUDENT` or `ROLE_ADMIN` and respects `enabled`. |
| `JwtAuthenticationFilter` | `doFilterInternal(...)` | Reads `Authorization: Bearer <token>`. If valid and `SecurityContext` is empty, loads `UserDetails`, constructs `UsernamePasswordAuthenticationToken`, attaches request details, and populates `SecurityContextHolder`. Clears context on lookup error. |
| `AdminBootstrapRunner` | `run(ApplicationArguments)` | Runs on startup. If `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars are non-blank and email does not yet exist, inserts an `ADMIN` user with BCrypt-hashed password. |
| `OpenApiConfig` | `mathSutraOpenApi()` | Configures Swagger UI (`/swagger-ui.html`) with Bearer JWT security scheme. |

### 3.2 Common Envelope & Exception Handling
- **`ApiResponse<T>`**: Standard JSON record envelope `{ success, message, data, timestamp }` with factory helpers `ok(data)`, `ok(message, data)`, and `error(message)`.
- **`GlobalExceptionHandler`** (`@RestControllerAdvice`): Maps exceptions cleanly without leaking stack traces:
  - `ResourceNotFoundException` → `404`
  - `BadRequestException` → `400`
  - `ConflictException` → `409`
  - `BadCredentialsException` → `401` (`"Invalid email or password."`)
  - `AccessDeniedException` → `403`
  - `MethodArgumentNotValidException` → `400` with `data` map `{ fieldName: message }`
  - `Exception` → logs server-side and returns generic `500`

### 3.3 Services (Business Logic)

#### `AuthService`
- **`register(RegisterRequest)`** (`@Transactional`): Lowercases/trims email; throws `ConflictException` (`409`) if duplicate; creates `User` with `Role.STUDENT`, BCrypt password hash, default `targetClassCode="class-10"` if blank; persists and returns `AuthResponse` with fresh JWT.
- **`login(LoginRequest)`** (`@Transactional(readOnly=true)`): Lowercases/trims email; calls `authenticationManager.authenticate(...)` (throws `BadCredentialsException` on mismatch); loads `User`; returns `AuthResponse`.
- **`getCurrentUser(String email)`** (`@Transactional(readOnly=true)`): Loads `User` and maps to `UserDto` (never exposes `passwordHash`).

#### `CatalogService`
- **`getActiveBanners()`**: Fetches active `hero_banners` ordered by `displayOrder ASC` and maps to `HeroBannerDto`.
- **`getAllClasses()` / `getClassByCode(String code)`**: Loads `class_levels` and aggregates live counts (`chapterCount`, `noteCount`, `videoCount`, `mcqCount`) for each class.
- **`getChapters(String classCode)` / `getChapterBySlug(String slug)`**: Lists chapters (all or filtered by `classCode`) ordered by `chapterNumber`, adding live note/video/MCQ counts.
- **`getNotes(String classCode)` / `getNotesByChapter(Long chapterId)`**: Returns published `StudyNoteSummaryDto` items using `JOIN FETCH` to avoid N+1 queries.
- **`getNoteBySlug(String slug)`** (`@Transactional`): Loads published note, increments `viewCount` by 1, saves, and returns full `StudyNoteDetailDto`.
- **`getVideos(String classCode, boolean sampleOnly)` / `getVideosByChapter(Long chapterId)`**: Returns `VideoLessonDto` list filtered optionally by class and `is_sample`.
- **`search(String query)`**: If trimmed query `< 2` chars, returns empty result lists. Otherwise runs case-insensitive `LIKE` queries across `chapters`, `study_notes`, and `video_lessons` (max 8 per category).

#### `QuizService`
- **`getMcqsByChapter(Long chapterId)` / `getMcqsByClass(String classCode)`**: Maps `McqQuestion` → `McqPublicDto`, **explicitly stripping `correctOption` and `explanation`** so students cannot cheat via DevTools.
- **`submitQuiz(QuizSubmissionRequest, String authenticatedEmail)`** (`@Transactional`): Loads chapter and all its questions; maps submitted answers by `questionId`; compares uppercase selected option vs `correctOption`; builds `QuestionReviewDto` list with explanations; computes `scorePercent` rounded to 2 decimals. If caller is authenticated, inserts a `QuizAttempt` row and sets `savedToAccount=true`.

#### `ProgressService`
- **`getDashboard(String email)`** (`@Transactional(readOnly=true)`): Loads user's latest 20 `QuizAttempt` records, all `UserBookmark` rows, `totalAttempts`, and `averageAccuracy`.
- **`toggleBookmark(String email, BookmarkRequest)`** (`@Transactional`): Looks up `(userId, itemType, itemId)`. If present, deletes and returns `null`; otherwise inserts and returns the saved `BookmarkDto`.
- **`getBookmarks(String email)`**: Lists user's bookmarks newest first.
- **`submitInquiry(InquiryRequest)`** (`@Transactional`): Stores a `LeadInquiry` with `status="NEW"` and returns `InquiryDto`.

#### `AdminService`
- **`getStats()`**: Returns KPI counts (`totalStudents`, `totalChapters`, `totalNotes`, `totalMcqs`, `totalVideos`, `totalAttempts`, `openInquiries`).
- **`createChapter` / `deleteChapter`**: Resolves `ClassLevel`, generates unique slug via `SlugUtil.toSlug(...)` (appends 6-char UUID suffix on collision), persists/deletes.
- **`createNote` / `deleteNote`**: Resolves `Chapter`, generates unique slug, persists/deletes `StudyNote`.
- **`createVideo` / `deleteVideo`**: Resolves `Chapter`, persists/deletes `VideoLesson`.
- **`createMcq` / `getAllMcqsForChapter` / `deleteMcq`**: Resolves `Chapter`, persists/deletes `McqQuestion`; admin getter exposes `correctOption` & `explanation` via `McqAdminDto`.
- **`getInquiries()`**: Lists all `lead_inquiries` newest first.

#### `SlugUtil`
- **`toSlug(String input)`**: Normalizes Unicode diacritics, lowercases, replaces non-alphanumeric runs with `-`, trims edge hyphens (defaults to `"item"`).

### 3.4 JPA Repositories & Key JPQL Queries
| Repository | Custom / Derived Queries |
| --- | --- |
| `UserRepository` | `findByEmailIgnoreCase`, `existsByEmailIgnoreCase` |
| `ClassLevelRepository` | `findAllByOrderByDisplayOrderAsc`, `findByCodeIgnoreCase` |
| `ChapterRepository` | `findByClassLevelCodeIgnoreCaseOrderByChapterNumberAsc`, `findAllByOrderByClassLevelDisplayOrderAscChapterNumberAsc`, `findBySlug`, `existsBySlug`, `@Query search(q)` |
| `StudyNoteRepository` | `findByChapterIdAndPublishedTrueOrderByIdAsc`, `findBySlugAndPublishedTrue`, `existsBySlug`, `countByChapterIdAndPublishedTrue`, `@Query findPublishedFiltered(classCode)` *(aliases `c.classLevel cl`)*, `@Query search(q)` |
| `VideoLessonRepository` | `findByChapterIdOrderByIdAsc`, `countByChapterId`, `@Query findFiltered(classCode, sampleOnly)` *(aliases `c.classLevel cl`)*, `@Query search(q)` |
| `McqQuestionRepository` | `findByChapterIdOrderByIdAsc`, `countByChapterId`, `@Query findWithChapterByChapterId`, `@Query findByClassCode` *(aliases `c.classLevel cl`)* |
| `QuizAttemptRepository` | `@Query findByUserIdWithChapter`, `@Query averageScoreByUserId`, `countByUserId` |
| `UserBookmarkRepository` | `findByUserIdOrderByCreatedAtDesc`, `findByUserIdAndItemTypeAndItemId`, `countByUserId` |
| `HeroBannerRepository` | `findByActiveTrueOrderByDisplayOrderAsc` |
| `LeadInquiryRepository` | `findAllByOrderByCreatedAtDesc` |

---

## 4. Complete REST API Specification

All responses wrap payload in `ApiResponse<T>`:
```json
{
  "success": true,
  "message": "OK",
  "data": { ... },
  "timestamp": "2026-12-25T13:15:00Z"
}
```

### Auth (`/api/v1/auth`)
| Method | Endpoint | Access | Request Body | Response `data` | Codes |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | `RegisterRequest` (`fullName`, `email`, `password` min 6, `targetClassCode`, `phone`) | `AuthResponse` (`token`, `expiresInMs`, `user`) | `201`, `400`, `409` |
| `POST` | `/api/v1/auth/login` | Public | `LoginRequest` (`email`, `password`) | `AuthResponse` | `200`, `400`, `401` |
| `GET` | `/api/v1/auth/me` | Authenticated | — | `UserDto` | `200`, `401` |

### Public Catalog (`/api/v1`)
| Method | Endpoint | Access | Query / Path | Response `data` |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/banners` | Public | — | `HeroBannerDto[]` |
| `GET` | `/api/v1/classes` | Public | — | `ClassLevelDto[]` |
| `GET` | `/api/v1/classes/{code}` | Public | `code` (e.g. `class-10`) | `ClassLevelDto` |
| `GET` | `/api/v1/chapters` | Public | `?classCode=` | `ChapterSummaryDto[]` |
| `GET` | `/api/v1/chapters/{slug}` | Public | `slug` | `ChapterSummaryDto` |
| `GET` | `/api/v1/chapters/{chapterId}/notes` | Public | `chapterId` | `StudyNoteSummaryDto[]` |
| `GET` | `/api/v1/chapters/{chapterId}/videos` | Public | `chapterId` | `VideoLessonDto[]` |
| `GET` | `/api/v1/notes` | Public | `?classCode=` | `StudyNoteSummaryDto[]` |
| `GET` | `/api/v1/notes/{slug}` | Public | `slug` (increments views) | `StudyNoteDetailDto` |
| `GET` | `/api/v1/videos` | Public | `?classCode=&sampleOnly=false` | `VideoLessonDto[]` |
| `GET` | `/api/v1/search` | Public | `?q=quadratic` (min 2 chars) | `SearchResultsDto` |

### MCQs & Quiz Evaluation (`/api/v1`)
| Method | Endpoint | Access | Body / Path | Response `data` |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/mcqs/chapter/{chapterId}` | Public | `chapterId` | `McqPublicDto[]` (answers hidden) |
| `GET` | `/api/v1/mcqs/class/{classCode}` | Public | `classCode` | `McqPublicDto[]` |
| `POST` | `/api/v1/quizzes/submit` | Public / Auth | `QuizSubmissionRequest` (`chapterId`, `answers[]`, `timeSpentSeconds`) | `QuizResultDto` (persisted if signed in) |

### Student Progress & Support
| Method | Endpoint | Access | Body | Response `data` |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/progress/dashboard` | Authenticated | — | `DashboardDto` |
| `GET` | `/api/v1/progress/bookmarks` | Authenticated | — | `BookmarkDto[]` |
| `POST` | `/api/v1/progress/bookmarks/toggle` | Authenticated | `BookmarkRequest` (`itemType`: `NOTE`/`VIDEO`, `itemId`, `itemTitle`, `itemSubtitle`, `itemLink`) | `BookmarkDto \| null` |
| `POST` | `/api/v1/inquiries` | Public | `InquiryRequest` (`studentName`, `phone`, `classCode`, `message`) | `InquiryDto` (`201`) |

### Admin CMS (`/api/v1/admin/**` — Requires `ROLE_ADMIN`)
| Method | Endpoint | Body | Response `data` |
| --- | --- | --- | --- |
| `GET` | `/api/v1/admin/stats` | — | `AdminStatsDto` |
| `POST` | `/api/v1/admin/chapters` | `CreateChapterRequest` | `ChapterSummaryDto` (`201`) |
| `DELETE` | `/api/v1/admin/chapters/{id}` | — | `null` |
| `POST` | `/api/v1/admin/notes` | `CreateNoteRequest` | `StudyNoteDetailDto` (`201`) |
| `DELETE` | `/api/v1/admin/notes/{id}` | — | `null` |
| `POST` | `/api/v1/admin/videos` | `CreateVideoRequest` | `VideoLessonDto` (`201`) |
| `DELETE` | `/api/v1/admin/videos/{id}` | — | `null` |
| `GET` | `/api/v1/admin/mcqs/chapter/{chapterId}` | — | `McqAdminDto[]` |
| `POST` | `/api/v1/admin/mcqs` | `CreateMcqRequest` | `McqAdminDto` (`201`) |
| `DELETE` | `/api/v1/admin/mcqs/{id}` | — | `null` |
| `GET` | `/api/v1/admin/inquiries` | — | `InquiryDto[]` |

---

## 5. Frontend Layer (Angular 19)

Every component uses standalone APIs, Angular **Signals**, and has its own dedicated folder containing 4 files: `.component.ts`, `.component.html`, `.component.css`, and `.component.spec.ts` (`18` components = `72` files).

### Route Map (`src/app/app.routes.ts`)
| Route | Guard(s) | Lazy-Loaded Component Folder |
| --- | --- | --- |
| `/` | — | `features/home/` |
| `/classes` | — | `features/classes/classes-catalog/` |
| `/classes/:code` | — | `features/classes/class-detail/` |
| `/notes` | — | `features/classes/notes-library/` |
| `/notes/:slug` | — | `features/note-reader/` |
| `/quiz/:chapterId` | — | `features/mcq-practice/` |
| `/videos` | — | `features/videos/videos-library/` |
| `/login` | — | `features/auth/login/` |
| `/register` | — | `features/auth/register/` |
| `/dashboard` | `authGuard` | `features/dashboard/` |
| `/admin` | `authGuard`, `adminGuard` | `features/admin/admin-dashboard/` |
| `**` | — | Redirects to `/` |

### Core Services, Interceptor & Guards (`src/app/core/`)
- **`authInterceptor`**: Checks `auth.getToken()`; if URL starts with `environment.apiBaseUrl` or `/api`, clones request adding `Authorization: Bearer <token>`.
- **`authGuard`**: Returns `true` when `auth.isLoggedIn()`, otherwise redirects to `/login`.
- **`adminGuard`**: Returns `true` when `auth.isLoggedIn() && auth.isAdmin()`, otherwise redirects to `/`.
- **`AuthService`**: Holds `currentUser` signal + `isLoggedIn` & `isAdmin` computed signals. Methods: `getToken()`, `register()`, `login()`, `refreshProfile()`, `logout()`, `persistSession()`, `readStoredUser()`.
- **`CatalogService`**: Wraps public `GET` endpoints and unwraps `ApiResponse.data` via RxJS `map`: `getBanners()`, `getClasses()`, `getClassByCode()`, `getChapters()`, `getNotes()`, `getNotesByChapter()`, `getNoteBySlug()`, `getVideos()`, `getVideosByChapter()`, `search()`.
- **`QuizService`**: `getMcqsByChapter()`, `getMcqsByClass()`, `submitQuiz()`.
- **`ProgressService`**: `getDashboard()`, `getBookmarks()`, `toggleBookmark()`, `submitInquiry()`.
- **`AdminService`**: `getStats()`, `createChapter()`, `deleteChapter()`, `createNote()`, `deleteNote()`, `createVideo()`, `deleteVideo()`, `getMcqsByChapter()`, `createMcq()`, `deleteMcq()`, `getInquiries()`.
- **`ToastService`**: Signal-backed toast queue with auto-dismiss (3.6s): `show()`, `success()`, `error()`, `info()`, `dismiss()`.

### Component State & Method Logic
- **`NavbarComponent`** (`shared/components/navbar/`): Loads `classes` signal for the `All Classes` mega-dropdown; `classesByGroup(prefix)`, `toggleDropdown()`, `closeAll()`, `firstName()`, `initial()`, `logout()`.
- **`MathTextComponent`** (`shared/components/math-text/`): On `@Input` changes, extracts `$$...$$` / `$...$`, renders via `katex.renderToString()`, escapes remaining HTML to block XSS, applies Markdown formatting (`##`, `###`, lists, bold, inline code), reinserts KaTeX spans, and sanitizes via `DomSanitizer.bypassSecurityTrustHtml()`.
- **`VideoModalComponent`** (`shared/components/video-modal/`): Detects `.mp4` (HTML5 `<video>`) vs YouTube links (converts `watch?v=` / `youtu.be/` to `/embed/{id}?autoplay=1` with `DomSanitizer.bypassSecurityTrustResourceUrl()`). Emits `close`.
- **`SupportWidgetComponent`** (`shared/components/support-widget/`): Floating FAB opening a mentor-callback drawer backed by `POST /api/v1/inquiries`.
- **`ToastComponent`** (`shared/components/toast/`): Renders `toastService.toasts()`.
- **`HomeComponent`** (`features/home/`): Auto-rotating banner carousel (`setSlide`, `prevSlide`, `nextSlide` with 5.5s timer), Class V–XII group filter (`selectedGroup` computed `filteredClasses`), live search (`runSearch`, `clearSearch`), top 6 notes, top 4 sample videos opening `VideoModalComponent`.
- **`ClassesCatalogComponent`** (`features/classes/classes-catalog/`): Renders all 8 classes with live DB counts.
- **`ClassDetailComponent`** (`features/classes/class-detail/`): Reads `:code` param, fetches class info, chapters, notes, and videos in parallel; tabbed UI (`chapters | notes | videos`); links chapters to first note (`firstNoteForChapter`), MCQ quiz, and first video (`firstVideoForChapter`).
- **`NotesLibraryComponent`** (`features/classes/notes-library/`): Filterable library of all published notes by class (`selectClass`).
- **`NoteReaderComponent`** (`features/note-reader/`): Fetches full note by `:slug`, renders content + sticky formula sheet with `MathTextComponent`, toggles bookmark (`toggleBookmark`), triggers browser PDF print (`printNote`).
- **`McqPracticeComponent`** (`features/mcq-practice/`): Live timer (`elapsedSeconds`), `answers` map signal, `markedForReview` Set signal, question palette navigation (`selectOption`, `toggleReview`, `prev`, `next`), server evaluation (`submit`), solution review, and `retake()`.
- **`VideosLibraryComponent`** (`features/videos/videos-library/`): Filterable video grid across Class V–XII launching `VideoModalComponent`.
- **`LoginComponent` / `RegisterComponent`** (`features/auth/login/`, `features/auth/register/`): Form submission with field-level validation error extraction from `err.error.data`, redirecting `ADMIN` → `/admin` and `STUDENT` → `/dashboard`.
- **`DashboardComponent`** (`features/dashboard/`): Loads `DashboardData` (`totalAttempts`, `averageAccuracy`, `bookmarkCount`, `recentAttempts`, `bookmarks`).
- **`AdminDashboardComponent`** (`features/admin/admin-dashboard/`): Tabbed CMS (`chapter | note | mcq | video | inquiry`) showing live KPI stats and CRUD forms backed by `AdminService`.

---

## 6. Configuration & Environment Reference

| Key / Env Var | Location | Default (Dev) | Purpose |
| --- | --- | --- | --- |
| `SERVER_PORT` | `application.yml` | `8080` | Spring Boot HTTP port |
| `DB_URL` | `application.yml` | `jdbc:mysql://localhost:3306/mathsutra_db?createDatabaseIfNotExist=true&...` | MySQL 8 JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | `application.yml` | `root` / `root` | MySQL 8 credentials |
| `JWT_SECRET` | `application.yml` | dev Base64 key | **Override in prod** with 256-bit+ Base64 secret |
| `JWT_EXPIRATION_MS` | `application.yml` | `86400000` (24h) | JWT TTL |
| `CORS_ALLOWED_ORIGINS` | `application.yml` | `http://localhost:4200,http://127.0.0.1:4200` | Allowed frontend origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | `application.yml` | blank / blank / `MathSutra Admin` | Optional one-time startup admin bootstrap |
| `apiBaseUrl` | `environment.ts` / `environment.prod.ts` | `http://localhost:8080/api/v1` (dev) / `/api/v1` (prod) | Angular REST API base URL |

---

## 7. Verification Status

- **Backend**: `mvn test-compile` succeeds (`47` Java source files, JDK 17). Live startup verified against MySQL 8 (`mathsutra_db`), Flyway `V1` & `V2` migrated cleanly, `/actuator/health` → `{"status":"UP"}`, REST API verified (`banners=3`, `classes=8`, `notes=10`, `videos=10`, `class10Mcqs=6`).
- **Frontend**: `18` components organized in dedicated 4-file folders (`72` files total, `0` incomplete). `npm run build` succeeds cleanly with zero errors.

---

## 8. User Story Changelog

| Date | Story / Change | DB / Backend Impact | Frontend Impact |
| --- | --- | --- | --- |
| 2026-12-25 | **US-01: Initial Portal Scaffold (Class V–XII)** | Created `V1__init_schema.sql`, `V2__seed_data.sql`, full Spring Boot 3.3.5 + MySQL 8 + Flyway + JWT backend (47 classes) | Created Angular 19 standalone app with PW-inspired UI, KaTeX reader, CBT MCQ engine, video modal, dashboard, and Admin CMS |
| 2026-12-25 | **US-02: MySQL Credentials & JPQL Query Fixes** | Fixed `$root` → `${DB_USERNAME:root}` / `${DB_PASSWORD:root}` and added `createDatabaseIfNotExist=true` in `application.yml`; fixed `c.code` / `c.displayOrder` → `cl.*` aliases in `StudyNoteRepository`, `VideoLessonRepository`, `McqQuestionRepository` | Verified live API connectivity |
| 2026-12-25 | **US-03: Auth Connectivity & Validation UX** | Confirmed CORS preflight on port `8080` | Added `proxyConfig` to `angular.json`, pointed `environment.ts` directly to `http://localhost:8080/api/v1`, updated `authInterceptor`, surfaced field-level validation errors on Login/Register |
| 2026-12-25 | **US-04: Component-Wise Architecture Refactor** | — | Split all 18 components into separate `.html`, `.css`, `.ts`, `.spec.ts` files (`72` files), converted `home.component.scss` → `.css`, moved `auth/`, `classes/`, `admin/`, `videos/` components into dedicated subfolders, updated `app.routes.ts` & `angular.json` default style to `css` |
| 2026-12-25 | **US-05: Living Architecture Documentation** | — | Created `frontend/docs/ARCHITECTURE.md` (tracked in the `BuildStudyPortal` repo) with Mermaid diagrams, DB schema, method-level backend/frontend logic, full API contract, and user story changelog; linked from both `README.md` files |
| 2026-12-25 | **US-06: Angular `(submit)` Event Binding & Form Guards** | — | Replaced `(ngSubmit)` across all 8 `<form>` elements (Login, Register, Home Search, Support Widget, Admin CMS Chapter/Note/MCQ/Video) with Angular DOM event binding `(submit)="...($event, form)"`, explicit `event.preventDefault()`, `novalidate`, and `NgForm` validation guards calling `markAllAsTouched()` |
