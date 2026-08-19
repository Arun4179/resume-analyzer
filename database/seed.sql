-- Seed Data for AI-Powered Resume & Job Matching Assistant
USE resume_matcher_db;

-- 1. Sample Users (Passwords hashed for 'password123')
INSERT INTO users (id, email, password_hash, full_name, role) VALUES
(1, 'alex.developer@example.com', '$2a$10$wE9z5rXk.y/Mv6l0xR1Q0eTf8pW0Y7y5H6u4J3k2L1m0N9P8Q7R6S', 'Alex Rivera', 'candidate'),
(2, 'sarah.data@example.com', '$2a$10$wE9z5rXk.y/Mv6l0xR1Q0eTf8pW0Y7y5H6u4J3k2L1m0N9P8Q7R6S', 'Sarah Chen', 'candidate');

-- 2. Candidate Profiles
INSERT INTO candidate_profiles (id, user_id, full_name, email, phone, location, headline, education, skills, experience, projects, certifications) VALUES
(1, 1, 'Alex Rivera', 'alex.developer@example.com', '+1 (555) 234-5678', 'San Francisco, CA', 'Full-Stack Software Engineer | React, Node.js, Python & SQL',
'B.S. in Computer Science, University of California, Berkeley (2019-2023)',
'JavaScript, React.js, Node.js, Express.js, Python, REST APIs, MySQL, PostgreSQL, Git, HTML5, CSS3, Tailwind CSS',
'Full Stack Developer at TechVentures (2023 - Present)\n- Built scalable REST APIs using Express and Node.js servicing over 50k daily active users.\n- Developed responsive frontend applications in React with Redux state management.\n- Optimized MySQL database queries improving page load speeds by 40%.',
'AI Resume Matcher\n- Full-stack web application integrating React, Express, Python FastAPI RAG service, and MySQL.\n- Real-time text extraction and OpenAI embedding similarity search for candidate job compatibility scoring.',
'AWS Certified Cloud Practitioner, Meta Front-End Developer Certificate'),

(2, 2, 'Sarah Chen', 'sarah.data@example.com', '+1 (555) 876-5432', 'Seattle, WA', 'Data Scientist & Machine Learning Engineer | Python, PyTorch, RAG',
'M.S. in Data Science, University of Washington (2021-2023)',
'Python, PyTorch, TensorFlow, Scikit-Learn, Pandas, NumPy, SQL, RAG, OpenAI API, LangChain, Docker, Git',
'Machine Learning Engineer at AI Labs (2023 - Present)\n- Designed and deployed LLM Retrieval-Augmented Generation (RAG) pipelines.\n- Built document vector search embeddings using OpenAI embeddings and FAISS vector indices.',
'Neural Document Search Engine\n- High-speed semantic text chunking and similarity search platform for enterprise documentation.',
'TensorFlow Developer Certificate, DeepLearning.AI Generative AI Specialist');

-- 3. Resumes
INSERT INTO resumes (id, user_id, filename, original_filename, file_path, file_size, mime_type, parsed_text, parsed_skills, parsed_education, parsed_experience, parsed_projects, parsed_certifications) VALUES
(1, 1, 'alex_rivera_resume.pdf', 'Alex_Rivera_Resume.pdf', '/uploads/alex_rivera_resume.pdf', 102400, 'application/pdf',
'Alex Rivera\nFull-Stack Software Engineer\nEmail: alex.developer@example.com | Phone: +1 (555) 234-5678\n\nSUMMARY\nPassionate Full-Stack Developer with expertise in building responsive web applications using React, Node.js, Express, Python, and SQL databases.\n\nTECHNICAL SKILLS\nFrontend: React.js, JavaScript, HTML5, CSS3, Redux\nBackend: Node.js, Express.js, Python, REST APIs\nDatabases: MySQL, PostgreSQL\nTools: Git, GitHub, VS Code\n\nEXPERIENCE\nFull Stack Developer | TechVentures (2023 - Present)\n- Developed RESTful web services in Express.js.\n- Implemented dynamic user interfaces in React.js.\n\nEDUCATION\nB.S. Computer Science - UC Berkeley (2023)',
'["JavaScript", "React.js", "Node.js", "Express.js", "Python", "REST APIs", "MySQL", "PostgreSQL", "Git", "HTML5", "CSS3"]',
'["B.S. Computer Science - UC Berkeley (2023)"]',
'["Full Stack Developer at TechVentures (2023 - Present)"]',
'["AI Resume Matcher Application"]',
'["AWS Certified Cloud Practitioner"]'),

(2, 2, 'sarah_chen_resume.pdf', 'Sarah_Chen_Resume.pdf', '/uploads/sarah_chen_resume.pdf', 115000, 'application/pdf',
'Sarah Chen\nData Scientist & ML Engineer\nEmail: sarah.data@example.com\n\nSKILLS\nPython, PyTorch, Scikit-Learn, Pandas, NumPy, SQL, RAG, OpenAI API, LangChain, Docker, Git\n\nEXPERIENCE\nMachine Learning Engineer | AI Labs (2023-Present)\n- Built RAG vector search pipelines.\n\nEDUCATION\nM.S. Data Science - University of Washington',
'["Python", "PyTorch", "Scikit-Learn", "Pandas", "NumPy", "SQL", "RAG", "OpenAI API", "LangChain", "Docker", "Git"]',
'["M.S. Data Science - University of Washington"]',
'["Machine Learning Engineer at AI Labs"]',
'["Neural Document Search Engine"]',
'["TensorFlow Developer Certificate"]');

-- 4. Jobs
INSERT INTO jobs (id, title, company, location, job_type, experience_level, salary_range, description, requirements) VALUES
(1, 'Senior Full-Stack Engineer', 'Nexus Tech Solutions', 'San Francisco, CA (Hybrid)', 'Full-Time', 'Senior Level', '$130,000 - $160,000',
'We are looking for a Senior Full-Stack Engineer to architect and build high-performance web applications. You will work across React frontend interfaces, Node.js / Express microservices, and MySQL database backends. Familiarity with containerization (Docker) and CI/CD pipelines is required.',
'Requirements:\n- 3+ years experience with React.js and JavaScript ES6+.\n- Solid backend capabilities in Node.js, Express, and REST API design.\n- Experience with MySQL database schema optimization and indexing.\n- Proficiency with Git version control.\n- Practical experience with Docker containerization and Kubernetes orchestration.\n- Strong communication and problem-solving skills.'),

(2, 'AI / ML Engineer (RAG & LLM Specialist)', 'Cognitive AI Labs', 'Remote', 'Full-Time', 'Mid-Senior Level', '$140,000 - $175,000',
'Join our core AI team building cutting-edge Retrieval-Augmented Generation (RAG) platforms. You will develop embedding vector indices, document text chunking engines, and integrate OpenAI API models into production workflows.',
'Requirements:\n- Strong Python programming background.\n- Hands-on experience with RAG architecture, vector stores, and OpenAI APIs.\n- Expertise in PyTorch, Scikit-Learn, and data handling libraries.\n- Familiarity with Docker containers and cloud deployments.'),

(3, 'Frontend Developer (React.js)', 'PixelCraft Studios', 'Austin, TX (On-site)', 'Full-Time', 'Entry-Mid Level', '$90,000 - $115,000',
'PixelCraft Studios is seeking a creative Frontend Developer to craft beautiful, responsive web applications using React.js, CSS3, and modern JavaScript frameworks.',
'Requirements:\n- Proficiency in HTML5, CSS3, JavaScript, and React.js.\n- REST API integration experience.\n- Eye for UI/UX detail and visual animations.');

-- 5. Job Skills
INSERT INTO job_skills (job_id, skill_name, is_required) VALUES
(1, 'React.js', 1), (1, 'Node.js', 1), (1, 'Express.js', 1), (1, 'REST APIs', 1), (1, 'MySQL', 1), (1, 'Git', 1), (1, 'Docker', 1), (1, 'Kubernetes', 1),
(2, 'Python', 1), (2, 'RAG', 1), (2, 'OpenAI API', 1), (2, 'PyTorch', 1), (2, 'Vector Databases', 1), (2, 'Docker', 1),
(3, 'React.js', 1), (3, 'JavaScript', 1), (3, 'HTML5', 1), (3, 'CSS3', 1), (3, 'REST APIs', 1);

-- 6. Candidate Skills
INSERT INTO candidate_skills (candidate_id, skill_name, proficiency_level) VALUES
(1, 'React.js', 'Advanced'), (1, 'Node.js', 'Advanced'), (1, 'Express.js', 'Advanced'), (1, 'REST APIs', 'Advanced'), (1, 'MySQL', 'Intermediate'), (1, 'Python', 'Intermediate'), (1, 'Git', 'Advanced'),
(2, 'Python', 'Expert'), (2, 'RAG', 'Advanced'), (2, 'OpenAI API', 'Advanced'), (2, 'PyTorch', 'Advanced'), (2, 'Docker', 'Intermediate');

-- 7. Match Results Sample
INSERT INTO match_results (id, resume_id, job_id, match_score, experience_match, education_match, summary, matched_skills_json, missing_skills_json, rag_context_used) VALUES
(1, 1, 1, 82, 'Good Match', 'Strong Match',
'The candidate Alex Rivera demonstrates strong technical alignment with the Senior Full-Stack Engineer role. Key strengths include React.js, Node.js, Express.js, REST APIs, and MySQL. However, there are skill gaps in Docker containerization and Kubernetes orchestration.',
'["React.js", "Node.js", "Express.js", "REST APIs", "MySQL", "Git", "Python"]',
'["Docker", "Kubernetes"]',
'{"matched_chunks_count": 4, "top_similarity_score": 0.89}');

-- 8. Recommendations Sample
INSERT INTO recommendations (match_id, recommendation_text, category, priority) VALUES
(1, 'Master Docker fundamentals by containerizing a full-stack Express & React application.', 'Skill Improvement', 'High'),
(1, 'Gain hands-on practice with Kubernetes cluster deployment or MiniKube setups.', 'Skill Improvement', 'High'),
(1, 'Build a sample CI/CD pipeline using GitHub Actions to automate containerized deployments.', 'Project Suggestion', 'Medium');
