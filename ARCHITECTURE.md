
# Krikbuzz Live – Architecture

## 1. System Architecture

Krikbuzz Live is a Next.js application that simulates a live cricket match. The frontend communicates with API routes that handle match simulation, authentication, and AI-powered features.

### Architecture Diagram

```mermaid
flowchart TD
    A["User / Browser"] --> B["Next.js Frontend"]
    B --> C["Next.js API Routes"]

    C --> D["Match Tick API"]
    C --> E["Authentication API"]
    C --> F["AI Assistant API"]

    D --> G["Match Simulator"]
    G --> H[("SQLite Database")]

    F --> I["AI Service Adapter"]
    I --> J["Groq API"]
    I --> H

    E --> K["bcrypt Password Hashing"]
    E --> L["JWT Authentication"]

    H --> M["Match and Ball Data"]
    H --> N["User Data"]
```

### Main Components

| Component | Responsibility |
|---|---|
| Next.js Frontend | Displays the scoreboard, commentary, login, registration, and AI assistant. |
| API Routes | Handle frontend requests and server-side operations. |
| Match Simulator | Generates runs, wickets, overs, and ball commentary. |
| SQLite Database | Stores match state, ball history, and user records. |
| AI Service Adapter | Sends prompts to the Groq API and handles AI failures. |
| Authentication | Uses bcrypt for password hashing and JWT for authentication. |

### Match Update Flow

1. The browser requests match updates from `/api/tick`.
2. The API calls the match simulator.
3. The simulator generates the next ball outcome.
4. Commentary is generated using AI when available, with template commentary as a fallback.
5. The ball record and updated match score are saved in the database.
6. The API returns the latest match information.
7. The frontend refreshes the scoreboard and commentary.

### AI Assistant Flow

1. The user submits a cricket-related question.
2. The frontend sends the question to `/api/ask`.
3. The API retrieves the current match and recent ball history.
4. The AI service sends the question and match context to Groq.
5. The AI response is returned to the frontend.
6. If AI is unavailable, the application displays a fallback response.

---

## 2. Data Model

The application uses SQLite through `better-sqlite3`.

### Database Tables

#### 2.1 matches

Stores the current match state.

| Column | Description |
|---|---|
| id | Unique match identifier |
| team_a | First team name |
| team_b | Second team name |
| score | Current total runs |
| wickets | Number of wickets lost |
| overs | Number of completed overs |
| balls | Balls bowled in the current over |
| updated_at | Last update timestamp |

#### 2.2 balls

Stores individual ball-by-ball records.

| Column | Description |
|---|---|
| id | Unique ball record ID |
| match_id | Related match identifier |
| over_number | Over number |
| ball_number | Ball number within the over |
| runs | Runs scored on the delivery |
| is_wicket | Indicates whether a wicket occurred |
| commentary | Commentary for the delivery |
| created_at | Record creation timestamp |

#### 2.3 users

Stores registered user information.

| Column | Description |
|---|---|
| id | Unique user identifier |
| email | User email address |
| password_hash | Hashed user password |
| role | User role, such as fan or admin |
| created_at | Account creation timestamp |

*Note: Verify all table and column names against the actual database schema before submission.*

### Entity Relationship Diagram

```mermaid
erDiagram
    MATCHES ||--o{ BALLS : contains

    MATCHES {
        string id PK
        string team_a
        string team_b
        int score
        int wickets
        int overs
        int balls
        int updated_at
    }

    BALLS {
        int id PK
        string match_id FK
        int over_number
        int ball_number
        int runs
        boolean is_wicket
        string commentary
        int created_at
    }

    USERS {
        string id PK
        string email
        string password_hash
        string role
        int created_at
    }
```

### Database Relationships

- One match can contain multiple ball records.
- Each ball record belongs to one match through `match_id`.
- The `match_id` field connects the `balls` table to the `matches` table.
- User records are stored separately for authentication.
- The current demo match uses the identifier `demo`.

---

## 3. Architecture Trade-offs

The application uses a simple architecture suitable for a lightweight cricket simulation project.

| Technology / Decision | Benefit | Trade-off |
|---|---|---|
| Next.js | Combines frontend and backend API routes in one project. | Frontend and backend concerns share one codebase. |
| SQLite | Lightweight database with simple setup and queries. | Limited suitability for highly concurrent production workloads. |
| better-sqlite3 | Provides straightforward synchronous database operations. | Synchronous queries can block the Node.js event loop. |
| Polling every 4 seconds | Simple way to refresh live match information. | Generates repeated requests compared with WebSockets. |
| Groq API | Provides AI-generated cricket commentary and answers. | Depends on network availability, API limits, and model availability. |
| Template fallback | Allows commentary to continue when AI is unavailable. | Fallback commentary is less dynamic. |
| JWT authentication | Supports stateless authentication. | Requires secure token storage and expiration management. |
| bcrypt | Stores password hashes instead of plaintext passwords. | Password hashing requires additional processing time. |

### Current Limitations

- The cricket match is simulated rather than connected to a real cricket data provider.
- The application currently focuses on a demo match.
- Polling is used instead of WebSockets or Server-Sent Events.
- Player-level scorecards and advanced match statistics are not implemented.
- AI-generated responses depend on an external API.
- AI responses may fall back to predefined messages when the service is unavailable.
- Database persistence depends on the configured SQLite storage and deployment environment.

### Future Improvements

- Introduce a persistent production database such as PostgreSQL.
- Use WebSockets for real-time score updates.
- Add player profiles, batting scorecards, and bowling figures.
- Add multiple matches and tournament support.
- Improve authentication and authorization for protected routes.
- Add automated tests and application monitoring.
- Improve AI commentary with more detailed match context.

---

## 4. Design Summary

Krikbuzz Live follows a layered application architecture.

- **Presentation layer:** Next.js user interface.
- **API layer:** Next.js route handlers.
- **Business logic layer:** Match simulator and AI service adapter.
- **Data layer:** SQLite database.
- **External service layer:** Groq API.

This separation keeps the application organized and makes individual components easier to maintain, test, and extend.

---

## 5. Security Considerations

- User passwords are hashed using bcrypt before storage.
- Authentication uses JWT tokens.
- AI API credentials are stored in environment variables.
- API keys and secrets must not be committed to the public GitHub repository.
- The `.env.local` file should remain excluded through `.gitignore`.
- Production environment variables should be configured securely in Vercel.
