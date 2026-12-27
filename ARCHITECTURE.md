

\# Krikbuzz Live – Architecture



\## 1. System Architecture



Krikbuzz Live is a Next.js application that simulates a live cricket match. The frontend communicates with API routes, which handle match simulation, authentication, and AI-powered features.



\### Architecture Diagram



```mermaid

flowchart TD

&#x20;   A\["User / Browser"] --> B\["Next.js Frontend"]

&#x20;   B --> C\["API Routes"]



&#x20;   C --> D\["Match API / Tick API"]

&#x20;   C --> E\["Authentication API"]

&#x20;   C --> F\["AI Assistant API"]



&#x20;   D --> G\["Match Simulator"]

&#x20;   G --> H\[("SQLite Database")]



&#x20;   F --> I\["AI Service Adapter"]

&#x20;   I --> J\["Groq API"]

&#x20;   I --> H



&#x20;   E --> K\["bcrypt Password Hashing"]

&#x20;   E --> L\["JWT Authentication"]



&#x20;   H --> M\["Match and Ball Data"]

&#x20;   H --> N\["User Data"]

```



\### Main Components



| Component | Responsibility |

|---|---|

| Next.js Frontend | Displays the scoreboard, commentary, login, and AI assistant. |

| API Routes | Handles frontend requests and server-side operations. |

| Match Simulator | Generates runs, wickets, overs, and commentary. |

| SQLite | Stores match state, ball history, and user records. |

| AI Service Adapter | Sends prompts to the Groq API and handles failures. |

| Authentication | Uses bcrypt for password hashing and JWT for authentication. |



\### Match Update Flow



1\. The browser requests match updates from `/api/tick`.

2\. The API calls the match simulator.

3\. The simulator generates the next ball outcome.

4\. Commentary is generated using AI when available, with template fallback.

5\. The ball record and updated match score are saved.

6\. The API returns the latest match state.

7\. The frontend refreshes the scoreboard and commentary.



\### AI Assistant Flow



1\. The user submits a cricket-related question.

2\. The frontend sends it to `/api/ask`.

3\. The API retrieves the current match and recent ball history.

4\. The AI service sends the question and match context to Groq.

5\. The response is returned to the frontend.

6\. If AI is unavailable, the application displays a fallback response.



\---



\## 2. Data Model



The application uses SQLite through `better-sqlite3`.



\### Database Tables



\#### `matches`



Stores the current match state.



| Column | Description |

|---|---|

| id | Unique match identifier |

| team\_a | First team name |

| team\_b | Second team name |

| score | Current total runs |

| wickets | Wickets lost |

| overs | Completed overs |

| balls | Balls bowled in the current over |

| updated\_at | Last update timestamp |



\#### `balls`



Stores individual ball-by-ball records.



| Column | Description |

|---|---|

| id | Unique ball record ID |

| match\_id | Related match identifier |

| over\_number | Over number |

| ball\_number | Ball number within the over |

| runs | Runs scored |

| is\_wicket | Whether a wicket occurred |

| commentary | Ball commentary |

| created\_at | Record creation timestamp |



\#### `users`



Stores registered user information.



| Column | Description |

|---|---|

| id | Unique user identifier |

| email | User email address |

| password\_hash | Hashed password |

| role | User role, such as fan or admin |

| created\_at | Account creation timestamp |



\*Confirm the exact column names against your database schema before submission.\*



\### Entity Relationship Diagram



```mermaid

erDiagram

&#x20;   MATCHES ||--o{ BALLS : contains



&#x20;   MATCHES {

&#x20;       string id PK

&#x20;       string team\_a

&#x20;       string team\_b

&#x20;       integer score

&#x20;       integer wickets

&#x20;       integer overs

&#x20;       integer balls

&#x20;       integer updated\_at

&#x20;   }



&#x20;   BALLS {

&#x20;       integer id PK

&#x20;       string match\_id FK

&#x20;       integer over\_number

&#x20;       integer ball\_number

&#x20;       integer runs

&#x20;       boolean is\_wicket

&#x20;       string commentary

&#x20;       integer created\_at

&#x20;   }



&#x20;   USERS {

&#x20;       string id PK

&#x20;       string email

&#x20;       string password\_hash

&#x20;       string role

&#x20;       integer created\_at

&#x20;   }

```



\### Relationships



\- One match can contain multiple ball records.

\- Each ball record belongs to one match through `match\_id`.

\- Users are stored separately for authentication.

\- The current demo match uses the identifier `demo`.



\---



\## 3. Architecture Trade-offs



| Decision | Benefit | Trade-off |

|---|---|---|

| Next.js | Frontend and backend API routes in one project. | Application concerns share one codebase. |

| SQLite | Lightweight and simple database operations. | In-memory storage is not persistent across server restarts. |

| better-sqlite3 | Simple synchronous database queries. | Synchronous operations can block the Node.js event loop. |

| Polling every 4 seconds | Simple way to refresh live match information. | Less efficient than WebSockets for real-time updates. |

| Groq API | AI-generated cricket commentary and answers. | Depends on network availability, API limits, and model availability. |

| Template fallback | Commentary continues when AI is unavailable. | Fallback commentary is less dynamic. |

| JWT authentication | Stateless authentication mechanism. | Requires secure token handling and expiration management. |

| bcrypt | Passwords are stored as hashes instead of plaintext. | Hashing adds processing overhead during authentication. |



\### Current Limitations



\- The match is simulated rather than connected to a real cricket data provider.

\- The demo database uses in-memory SQLite and does not provide durable production storage.

\- Polling is used instead of WebSockets or Server-Sent Events.

\- Player-level scorecards and advanced match statistics are not implemented.

\- AI responses depend on an external API.

\- The demo match is initialized with seed data.



\### Future Improvements



\- Introduce persistent PostgreSQL or another production database.

\- Use WebSockets for real-time score updates.

\- Add player profiles, batting scorecards, and bowling figures.

\- Add multiple matches and tournament support.

\- Improve authentication and authorization for protected routes.

\- Add automated tests and monitoring.



\---



\## 4. Design Summary



Krikbuzz Live follows a simple layered architecture:



\- \*\*Presentation layer:\*\* Next.js user interface.

\- \*\*API layer:\*\* Next.js route handlers.

\- \*\*Business logic layer:\*\* Match simulator and AI service adapter.

\- \*\*Data layer:\*\* SQLite database.

\- \*\*External service:\*\* Groq API.



This separation makes the application easier to understand, test, and extend.



