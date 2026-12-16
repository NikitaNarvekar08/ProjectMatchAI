# 🚀 ProjectMatch AI

### Smart Project Portfolio & Job Description Matching Platform



**Find the right projects for the right opportunity.**



ProjectMatch AI is an AI-powered project portfolio and job description matching platform designed to help students and developers understand how well their practical projects align with job requirements.



The platform analyzes job descriptions, identifies required technical skills, evaluates the user's project portfolio, calculates matching scores, and highlights skill gaps that need improvement.



It provides a centralized workspace where users can manage projects, analyze job opportunities, track their progress, and improve their career readiness.



---



## 📌 Table of Contents



1. [Overview](#-overview)

2. [Problem Statement](#-problem-statement)

3. [Proposed Solution](#-proposed-solution)

4. [Key Features](#-key-features)

5. [Application Modules](#-application-modules)

6. [Application Screenshots](#-application-screenshots)

7. [Technology Stack](#-technology-stack)

8. [System Architecture](#-system-architecture)

9. [Project Workflow](#-project-workflow)

10. [Database Design](#-database-design)

11. [API Overview](#-api-overview)

12. [Installation and Setup](#-installation-and-setup)

13. [Environment Configuration](#-environment-configuration)

14. [Running the Application](#-running-the-application)

15. [Testing](#-testing)

16. [Performance Optimization](#-performance-optimization)

17. [Security](#-security)

18. [Future Enhancements](#-future-enhancements)

19. [Project Structure](#-project-structure)

20. [Author](#-author)



---



## 📖 Overview



Students and developers often build multiple projects but struggle to understand how relevant those projects are to their desired job roles.



Traditional job searching platforms primarily focus on resumes and listed skills. They do not always provide a clear connection between the actual projects a candidate has developed and the technical requirements mentioned in job descriptions.



ProjectMatch AI addresses this problem by connecting project portfolios with job requirements.



Users can:



- Create and maintain a personal project portfolio.

- Upload and manage project files.

- Track project progress and status.

- Paste job descriptions for analysis.

- Identify technical skills required by employers.

- Calculate project-to-job matching scores.

- Identify missing or weak skills.

- Review previous job analyses.

- Monitor portfolio statistics through a dashboard.



---



## ❗ Problem Statement



Students and entry-level developers frequently face difficulties identifying whether their practical projects demonstrate the skills required for specific job opportunities.



Some common challenges include:



- Difficulty comparing personal projects with job descriptions.

- Lack of visibility into technical skill gaps.

- Difficulty organizing multiple development projects.

- No centralized platform for tracking project progress.

- Limited understanding of how portfolio projects contribute to job readiness.



There is a need for a platform that analyzes project portfolios against job descriptions and provides meaningful insights to improve employability.



---



## 💡 Proposed Solution



ProjectMatch AI provides a centralized platform that connects a user's project portfolio with job descriptions.



The system processes job descriptions, identifies relevant technical skills, compares them with skills represented in the user's projects, and generates matching insights.



The platform also provides project management, skill gap analysis, analysis history, notifications, and dashboard analytics.



---



## ✨ Key Features



### 1. User Authentication

- User registration and login.

- Secure password hashing.

- JWT-based authentication.

- Protected application routes.

- Account logout functionality.



### 2. My Projects – Project Portfolio Management

- Add and manage personal projects.

- Upload and store actual project files.

- Update project details.

- Search and organize projects.

- Track project status:

&#x20; - Active

&#x20; - In Progress

&#x20; - On Hold

- Track project completion percentage.

- Maintain a centralized project portfolio.



### 3. Job Description Analyzer

- Enter or paste job descriptions.

- Extract relevant technical skills.

- Compare job requirements with portfolio skills.

- Generate project matching results.

- Calculate portfolio matching percentages.

- Display identified skills and matching insights.



### 4. Match Results

- View job-to-project matching results.

- Understand how portfolio projects align with job requirements.

- Review matching scores.

- Export analysis results as PDF.



### 5. Skill Gap Analysis

- Identify skills required by job descriptions.

- Compare required skills against portfolio skills.

- Highlight missing or weak skills.

- Identify areas that require improvement.

- Support targeted technical learning.



### 6. Analysis History

- Store previous job description analyses.

- Review previously generated matching results.

- Maintain a history of analyzed opportunities.



### 7. Dashboard and Analytics

- View total projects.

- Track jobs analyzed.

- Monitor average matching scores.

- Identify skills that need improvement.

- View project and job analysis statistics.

- Display visual analytics and charts.

- Fetch and calculate dashboard information dynamically.



### 8. Notifications

- Receive application notifications.

- View notification history.

- Mark notifications as read.

- Delete notifications.



### 9. Profile and Account Settings

- View and update profile information.

- Change account password.

- Manage preferences and notification settings.



---



## 🧩 Application Modules



| Module | Description |

|---|---|

| Authentication | Registration, login and JWT security |

| Dashboard | Portfolio statistics and analytics |

| My Projects | Project creation, file management and progress tracking |

| Job Analyzer | Job description and skill analysis |

| Match Results | Project matching insights and PDF export |

| Skill Gap Analysis | Missing and weak skill identification |

| Analysis History | Previous job analysis records |

| Notifications | Notification management |

| Settings | Profile, password and preferences |



---




## 📸 Application Screenshots

Explore the main features and user interface of ProjectMatch AI.

### 1. Dashboard
The dashboard provides an overview of projects, job analyses, matching performance, and skill development.

![ProjectMatch AI Dashboard](docs/screenshots/dashboard.png)

### 2. My Projects
Manage personal projects, uploaded files, project status, and progress.

![My Projects](docs/screenshots/my-projects.png)

### 3. Job Analyzer
Analyze job descriptions and identify the skills required for a target opportunity.

![Job Analyzer](docs/screenshots/job-analyzer.png)

### 4. Match Results
Review project-to-job matching results and portfolio relevance.

![Match Results](docs/screenshots/match-results.png)

### 5. Skill Gap Analysis
Identify missing skills and areas that need improvement.

![Skill Gap Analysis](docs/screenshots/skill-gap-analysis.png)

### 6. Analysis History
Access previously saved job description analyses.

![Analysis History](docs/screenshots/analysis-history.png)

### 7. Settings
Manage profile information, account security, and application preferences.

![Settings](docs/screenshots/settings.png)

### 8. Notifications
View and manage application notifications.

![Notifications](docs/screenshots/notifications.png)

## 🛠️ Technology Stack



### Frontend

- React.js – User interface development.

- Vite – Frontend development and build tooling.

- JavaScript – Application logic.

- CSS – Styling and responsive layouts.

- React Router – Application navigation.

- Recharts – Data visualization.

- Axios – API communication.



### Backend

- Python – Backend programming.

- FastAPI – REST API development.

- PyMongo – Asynchronous MongoDB operations.

- JWT – Token-based authentication.

- Password hashing – Secure password storage.



### Database

- MongoDB – NoSQL database.

- MongoDB indexes – Optimized database query patterns.



### Testing and Development Tools

- Pytest – Backend testing.

- Vitest – Frontend unit testing.

- React Testing Library – Component testing.

- Playwright – End-to-end browser testing.

- ESLint – Code quality and linting.

- npm – Frontend package management.

- Git and GitHub – Version control.



---



## 🏗️ System Architecture



ProjectMatch AI follows a frontend-backend-database architecture.



```mermaid

flowchart TD

&#x20;   A[User] --> B[React Frontend]

&#x20;   B --> C[FastAPI Backend]

&#x20;   C --> D[JWT Authentication]

&#x20;   C --> E[Application Services]

&#x20;   E --> F[Project Management]

&#x20;   E --> G[Job Description Analysis]

&#x20;   E --> H[Skill Gap Analysis]

&#x20;   E --> I[Notifications]

&#x20;   F --> J[(MongoDB)]

&#x20;   G --> J

&#x20;   H --> J

&#x20;   I --> J

&#x20;   J --> C

&#x20;   C --> B

&#x20;   B --> K[Dashboard and Results]

```



### Architecture Components



**Frontend Layer**

- Provides the user interface.

- Handles user interactions.

- Communicates with backend APIs.

- Displays analytics, matching results and project information.



**Backend Layer**

- Handles business logic.

- Validates user requests.

- Performs authentication and authorization.

- Processes job description analysis.

- Retrieves and stores application data.



**Database Layer**

- Stores user accounts.

- Stores project information.

- Stores job analysis records.

- Stores notification information.



---



## 🔄 Project Workflow



```mermaid

flowchart TD

&#x20;   A[User Registration / Login] --> B[Dashboard]

&#x20;   B --> C[Manage Projects]

&#x20;   C --> D[Upload Project Files]

&#x20;   D --> E[Build Project Portfolio]

&#x20;   E --> F[Enter Job Description]

&#x20;   F --> G[Extract Required Skills]

&#x20;   G --> H[Compare With Portfolio]

&#x20;   H --> I[Calculate Matching Score]

&#x20;   I --> J[Display Match Results]

&#x20;   J --> K[Identify Skill Gaps]

&#x20;   K --> L[Review Analysis History]

```



---



## 🗄️ Database Design



ProjectMatch AI uses MongoDB as its database.



The main collections include:



| Collection | Purpose |

|---|---|

| users | User accounts and profile information |

| projects | User project portfolio details |

| job_analyses | Job description analysis records |

| notifications | User notification records |



### Database Index Optimization



The application includes compound indexes to support frequently used query patterns:



- Projects: `owner_email` and `created_at`.

- Job analyses: `owner_email` and `created_at`.

- Notifications: `owner_email` and `created_at`.

- Notifications: `owner_email` and `is_read`.



The users collection also has an existing unique email index.



---



## 🔌 API Overview



The backend exposes REST APIs through FastAPI.



| Endpoint | Method | Purpose |

|---|---|---|

| `/api/health` | GET | Check backend and database health |

| `/api/auth/...` | Various | Authentication and account management |

| `/api/projects/...` | Various | Project portfolio operations |

| `/api/jobs/analyze` | POST | Analyze a job description |

| `/api/jobs/...` | Various | Job analysis and history operations |

| `/api/notifications/...` | Various | Notification management |



The backend API documentation is available through Swagger UI.



```text

http://127.0.0.1:8000/docs

```



---



## ⚙️ Installation and Setup



### Prerequisites



Install the following before running the application:



- Python 3.13

- Node.js and npm

- MongoDB Community Server

- Git



### 1. Clone the Repository



```bash

git clone https://github.com/NikitaNarvekar08/ProjectMatchAI.git

```



```bash

cd ProjectMatchAI

```



### 2. Backend Setup



Navigate to the backend directory:



```powershell

cd backend

```



Create a virtual environment:



```powershell

python -m venv venv

```



Activate the environment:



```powershell

.\\venv\\Scripts\\Activate.ps1

```



Install backend dependencies:



```powershell

pip install -r requirements.txt

```



### 3. Configure Environment Variables



Create a `.env` file inside the `backend` directory.



Configure the MongoDB connection, database name and JWT secret using the exact variable names expected by the backend configuration.



Example values:



```env

MONGODB_URL=mongodb://127.0.0.1:27017

DATABASE_NAME=projectmatch_ai

JWT_SECRET_KEY=your_secure_random_secret

```



**Important:** Use a strong private JWT secret. Never upload your actual `.env` file or production credentials to GitHub.



### 4. Start the Backend



From the `backend` directory:



```powershell

uvicorn app.main:app --reload

```



Backend URL:



```text

http://127.0.0.1:8000

```



Swagger documentation:



```text

http://127.0.0.1:8000/docs

```



### 5. Frontend Setup



Open a new terminal:



```powershell

cd frontend

```



Install frontend dependencies:



```powershell

npm install

```



Start the development server:



```powershell

npm run dev

```



Frontend URL:



```text

http://localhost:5173

```



---



## 🧪 Testing



ProjectMatch AI includes automated backend, frontend and browser testing.



### Backend Tests



From the backend directory:



```powershell

pytest

```



**Latest verified result:** 47 tests passed.



### Frontend Unit Tests



From the frontend directory:



```powershell

npm run test:run

```



**Latest verified result:** 52 tests passed.



### Frontend Linting



```powershell

npm run lint

```



### Production Build



```powershell

npm run build

```



### End-to-End Testing



```powershell

npm run test:e2e

```



Playwright is configured for Chromium browser testing.



**Testing note:** Six of eight tests passed in the latest full E2E run. The remaining two could not be reliably verified because of local system memory limitations and a transient backend connection error.



---



## ⚡ Performance Optimization



Performance optimization was carried out across six phases.



| Phase | Optimization |

|---|---|

| 1 | Lazy loading of dashboard pages and bundle optimization |

| 2 | Dynamic loading of PDF export dependencies |

| 3 | Parallel dashboard API requests and memoized calculations |

| 4 | React component memoization to reduce unnecessary renders |

| 5 | MongoDB compound index optimization |

| 6 | Final code quality, security and regression checks |



### Bundle Optimization



The main JavaScript bundle was reduced from approximately:



- Before: 756 KB

- After: 317 KB



This represents an approximately **58% reduction** in the main bundle size.



Other improvements include:

- Lazy-loaded application pages.

- Lazy-loaded PDF export dependencies.

- Parallel API fetching.

- Memoized dashboard calculations.

- Memoized reusable dashboard components.

- Database indexes for common query patterns.



---



## 🔐 Security



Security measures implemented include:



- JWT-based authentication.

- Password hashing.

- Protected application routes.

- Environment-based secret configuration.

- Restricted CORS origins for the local frontend.

- User-specific data access.

- Validation of incoming requests.

- Environment files excluded from Git tracking.



Security audit results:



- Frontend npm audit: 0 vulnerabilities.

- Backend pip-audit: No known vulnerabilities found in the project virtual environment.



---



## 🚀 Future Enhancements



Potential future improvements include:



- Advanced AI-powered job description understanding.

- Semantic project and skill matching.

- Integration with GitHub repositories.

- Automated project technology detection.

- Resume analysis and job recommendations.

- Personalized learning roadmaps.

- Advanced portfolio analytics.

- Cloud deployment and scalable file storage.

- More comprehensive end-to-end testing.



---



## 📁 Project Structure



```text

ProjectMatchAI/

│

├── backend/

│   ├── app/

│   │   ├── database/

│   │   ├── routes/

│   │   ├── services/

│   │   └── main.py

│   ├── requirements.txt

│   └── .env

│

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── pages/

│   │   ├── services/

│   │   └── ...

│   ├── e2e/

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

└── README.md

```

