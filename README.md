# Full-Stack AI-Powered Resume & Job Matching Assistant

An enterprise-grade, full-stack career platform where candidates can upload PDF/DOCX resumes, browse or post target job descriptions, and execute Retrieval-Augmented Generation (RAG) AI match scoring using Python FastAPI, OpenAI vector embeddings, Express REST APIs, MySQL, and a modern React frontend.

---

## 🌟 Key Features

1. **User Authentication & Authorization**:
   - Secure candidate registration and login with bcrypt password hashing and JWT authorization headers.

2. **Candidate Profile Management**:
   - Comprehensive profile management including education background, technical skills, work experience, projects, and certifications.

3. **Resume Document Parsing & Text Extraction**:
   - Support for PDF, DOCX, DOC, and TXT uploads (up to 10MB).
   - Automated text extraction (`pdf-parse`, `mammoth`) and regex-based technical skill extractions.

4. **Job Description Catalog**:
   - Browse, search, filter, and post technical job requirements with required skill tags.

5. **Retrieval-Augmented Generation (RAG) AI Matching Engine**:
   - **Text Extraction & Cleaning**: Normalizes document whitespace and text formats.
   - **Chunking Pipeline**: Overlapping sliding-window document chunking.
   - **Dense & Sparse Embeddings**: OpenAI `text-embedding-3-small` dense vectors + TF-IDF vector similarity search.
   - **Vector Similarity Search**: Top-K similarity context retrieval against target job requirements.
   - **OpenAI LLM Integration**: Generates structured JSON matching evaluations (`gpt-4o-mini`).

6. **Interactive Match Results Dashboard**:
   - Animated SVG circular match percentage gauge.
   - Matched skills pills (emerald glow) vs. missing skill gaps (rose glow).
   - Experience and education compatibility badges.
   - Personalized career recommendations and action plan.
   - AI executive summary report.

---

## 🏗️ System Architecture

```
+-----------------------------------------------------------------------+
|                         React Frontend (Vite)                         |
|  - Candidate Dashboard    - Resume Upload & Parser                    |
|  - Profile Editor        - Job Catalog & Postings                     |
|  - Match Analyzer        - Match Results Visual Dashboard             |
+-----------------------------------+-----------------------------------+
                                    | REST APIs (axios + JWT)
                                    v
+-----------------------------------------------------------------------+
|                        Node.js Express Backend                        |
|  - Auth & Profile Controllers      - Resume Upload & Text Extractor   |
|  - Job Catalog Controller          - AI Match Orchestrator            |
|  - MySQL Database Persistence      - Error & JWT Middleware           |
+-----------------------------------+-----------------------------------+
                                    | REST (JSON)
                                    v
+-----------------------------------------------------------------------+
|                       Python FastAPI AI Service                       |
|  - Text Extraction & Chunking     - Embedding Vector Storage (NumPy)  |
|  - Top-K Similarity Search        - OpenAI RAG Prompt Generation      |
|  - Structured JSON Response Engine (with AI fallback mode)            |
+-----------------------------------------------------------------------+
                                    | SQL Queries
                                    v
+-----------------------------------------------------------------------+
|                            MySQL Database                             |
|  - users                 - candidate_profiles     - resumes           |
|  - jobs                  - job_skills             - candidate_skills  |
|  - match_results         - recommendations                            |
+-----------------------------------------------------------------------+
```

---

## 📂 Project Directory Structure

```
resumeanalyze/
├── database/
│   ├── schema.sql              # MySQL DDL table creation script
│   └── seed.sql                # Initial realistic sample data
├── backend/
│   ├── config/                 # DB connection manager (MySQL + SQLite fallback)
│   ├── controllers/            # Auth, Profile, Resume, Job, Matching controllers
│   ├── middleware/             # JWT auth guard, Multer upload, Error handler
│   ├── routes/                 # Express API router endpoints
│   ├── services/               # PDF/DOCX parser & AI HTTP client
│   ├── uploads/                # Resume file storage
│   ├── server.js               # Express entry point
│   ├── package.json
│   └── .env
├── ai-service/
│   ├── app/
│   │   ├── embeddings/         # In-memory vector store & cosine similarity search
│   │   ├── prompts/            # Structured JSON prompt templates
│   │   ├── rag/                # Document text chunker
│   │   ├── routes/             # FastAPI /api/analyze endpoints
│   │   ├── services/           # RAG pipeline & OpenAI API service
│   │   └── main.py             # FastAPI server entry point
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/         # Navbar, Sidebar, ScoreGauge, SkillBadge
    │   ├── context/            # AuthContext state provider
    │   ├── pages/              # Dashboard, Profile, Upload, Jobs, Matching, Results
    │   ├── services/           # Axios client with JWT interceptor
    │   ├── App.jsx             # React Router config
    │   ├── main.jsx
    │   └── index.css           # Modern dark glassmorphic design system
    ├── package.json
    └── vite.config.js
```

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, JavaScript, Vanilla CSS (CSS3 variables, Glassmorphism, Animations), Lucide Icons
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Multer, pdf-parse, mammoth
- **AI / RAG Microservice**: Python 3.12, FastAPI, Uvicorn, OpenAI API (`gpt-4o-mini`, `text-embedding-3-small`), NumPy, Scikit-Learn
- **Database**: MySQL (`mysql2/promise`) with automatic zero-config SQLite fallback for instant local testing

---

## 🚀 Installation & Setup Instructions

### 1. Database Setup (MySQL)
Execute the SQL scripts in your MySQL instance:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Python AI Service Setup
```bash
cd ai-service
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python app/main.py
```
*The Python AI Service will run on `http://127.0.0.1:8000`.*

### 3. Node.js Express Backend Setup
```bash
cd backend
npm install
npm run dev
```
*The Express Backend will run on `http://localhost:5000`.*

### 4. React Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*The React Frontend will run on `http://localhost:3000`.*

---

## 📡 REST API Documentation

### Auth APIs
- `POST /api/auth/register` - Create candidate account
- `POST /api/auth/login` - Authenticate & return JWT token

### Profile APIs
- `GET /api/profile` - Fetch candidate profile credentials
- `PUT /api/profile` - Update candidate profile info

### Resume APIs
- `POST /api/resumes/upload` - Upload PDF/DOCX file and parse skills
- `GET /api/resumes` - List uploaded candidate resumes
- `GET /api/resumes/:id` - Fetch parsed resume text and details

### Job APIs
- `GET /api/jobs` - List all job description postings
- `GET /api/jobs/:id` - Get specific job requirements
- `POST /api/jobs` - Post a new job description

### RAG Matching APIs
- `POST /api/matching/analyze` - Execute AI RAG match analysis
- `GET /api/matching/history` - Get candidate match history
- `GET /api/matching/:id` - Get visual match report breakdown

#### Example Analysis Request (`POST /api/matching/analyze`)
```json
{
  "resume_id": 1,
  "job_id": 1
}
```

#### Example Structured Response:
```json
{
  "matchId": 1,
  "matchScore": 82,
  "matchedSkills": ["Python", "React.js", "MySQL", "REST APIs", "Git"],
  "missingSkills": ["Docker", "Kubernetes"],
  "experienceMatch": "Good Match",
  "educationMatch": "Strong Match",
  "recommendations": [
    "Learn Docker fundamentals by containerizing a full-stack Express & React application.",
    "Gain hands-on practice with Kubernetes cluster deployment or MiniKube setups.",
    "Build a sample CI/CD pipeline using GitHub Actions to automate containerized deployments."
  ],
  "summary": "The candidate Alex Rivera demonstrates strong technical alignment with the Senior Full-Stack Engineer role. Key strengths include React.js, Node.js, Express.js, REST APIs, and MySQL. However, there are skill gaps in Docker containerization and Kubernetes orchestration.",
  "ragContextUsed": {
    "chunks_retrieved": 6,
    "top_similarity": 0.89,
    "retrieval_method": "OpenAI Dense Embeddings + Vector Search"
  }
}
```

---

## 🔒 Security Measures

- Passwords hashed securely using `bcryptjs` with salt factor 10.
- REST endpoints protected via `jsonwebtoken` (JWT) authorization guard.
- Strict Multer file upload filters restricting extensions to `.pdf`, `.docx`, `.doc`, `.txt` and size limit 10MB.
- Parameterized SQL queries preventing SQL Injection attacks.
- Environment variables protecting secret JWT keys and OpenAI API credentials.

---

## 🔮 Future Enhancements

- **Interactive Resume Tailoring**: Instant AI auto-rewriter for resume bullet points.
- **Mock Technical Interview Generator**: AI generates job-specific technical interview questions based on missing skills.
- **Salary Negotiation & Market Trends**: Dynamic market benchmarks for required skills.
