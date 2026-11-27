-- Mariam Gameel Portfolio v2 — Initial CV-Derived Seed Data
-- Run after 001_initial_schema.sql in Supabase SQL Editor.

-- Clear existing seed rows only if re-seeding an empty/fresh setup
TRUNCATE TABLE
  public.project_screenshots,
  public.projects,
  public.skills,
  public.experiences,
  public.education,
  public.certifications,
  public.site_profile
CASCADE;

-- 1. Site Profile
INSERT INTO public.site_profile (
  display_name,
  role_title,
  headline,
  short_intro,
  about_story,
  engineering_approach,
  currently_exploring,
  portrait_url,
  email,
  phone,
  linkedin_url,
  github_url,
  extra_links,
  cv_file_url,
  cv_filename,
  cv_updated_at,
  calm_mode_default,
  published
) VALUES (
  'Mariam Gameel',
  'Software Engineer | Full-Stack Developer',
  'Building ideas into digital experiences.',
  'Junior Software Engineer crafting responsive interfaces, modular RESTful APIs, and scalable full-stack web applications with a human-centered lens.',
  'I am a full-stack developer working across JavaScript, React, Node.js, Express.js, PHP, and Laravel, with hands-on experience designing RESTful APIs, relational and NoSQL schemas, and role-based security controls. My academic foundation in Psychology from Suez Canal University gives me a distinctly human-centered approach to engineering—bridging thoughtful user behavior insights with clean, dependable software architecture.',
  'I approach software engineering by balancing clarity for the end user with maintainability under the hood: modular backend services, validated API contracts, defensive authentication and OWASP-aligned security practices, and clean frontend components.',
  'Local LLM integration with Ollama, Retrieval-Augmented Generation (RAG), AWS cloud architecture, and CI/CD automation.',
  '',
  'mariamgameel51@gmail.com',
  '+20 106 675 8908',
  'https://www.linkedin.com/in/mariam-gameel',
  'https://github.com/mariamgameel',
  '[]'::jsonb,
  '/Mariam_Gameel_CV.pdf',
  'Mariam_Gameel_CV.pdf',
  now(),
  false,
  true
);

-- 2. Projects (No initial screenshots — ready for Admin Dashboard uploads)
INSERT INTO public.projects (
  slug,
  title,
  short_description,
  full_description,
  problem_statement,
  challenges_solutions,
  technologies,
  key_features,
  thumbnail_url,
  github_url,
  live_demo_url,
  status,
  is_featured,
  display_order
) VALUES
(
  'hrms',
  'HRMS – Human Resources Management System',
  'Full-stack web application designed to streamline HR operations, employee management, recruitment, and interview scheduling with local AI chatbot integration.',
  'An integrated enterprise HR platform built with Laravel 12, React, and MySQL. Designed to centralize employee management, recruitment pipelines, interviewer availability and scheduling, standardized candidate evaluations, and locally hosted AI chatbot assistance via Ollama.',
  'Organizations often manage employee records, interview scheduling, and candidate evaluations across disconnected workflows, leading to coordination delays and manual overhead.',
  'Structured clean database migrations and Eloquent ORM relationships for complex interview availability, booking, rescheduling, cancellation, and evaluation workflows, paired with Laravel Sanctum RBAC middleware and locally hosted LLM responses through Ollama.',
  ARRAY['PHP', 'Laravel 12', 'React', 'MySQL', 'Laravel Sanctum', 'REST APIs', 'Ollama', 'Git', 'Postman'],
  ARRAY[
    'Backend REST API development with standardized API responses',
    'Authentication, authorization, and Role-Based Access Control (RBAC)',
    'Interview scheduling, interviewer availability, rescheduling, cancellation, and evaluation workflows',
    'Database migrations and Eloquent ORM relationships',
    'AI-powered chatbot integration using locally hosted LLMs via Ollama'
  ],
  '',
  '',
  '',
  'published',
  true,
  1
),
(
  'pediatric-handover-system',
  'Pediatric Handover System',
  'Full-stack clinical coordination platform designed to digitize pediatric handovers, streamline patient follow-up, and improve shift communication among healthcare professionals.',
  'A secure MERN-stack healthcare web application built to structure pediatric clinical handovers, patient follow-up tracking, and shift management with role-based access control and centralized error handling.',
  'Manual or fragmented shift handovers in pediatric clinical environments make longitudinal patient follow-up harder and increase communication friction across shifts.',
  'Built modular Express.js REST services and Mongoose models secured with JWT authentication, bcryptjs hashing, Joi schema validation, Helmet HTTP headers, CORS policies, and centralized error handling.',
  ARRAY['React', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'bcryptjs', 'Joi', 'Helmet', 'CORS', 'Morgan'],
  ARRAY[
    'Authentication and role-based access control for clinical staff',
    'Digitized patient handover workflows and shift management',
    'Patient follow-up tracking and clinical information management',
    'Input validation with Joi and HTTP security hardening with Helmet & CORS',
    'Centralized error handling and modular API architecture'
  ],
  '',
  'https://github.com/mariamgameel/pediatric-handover-system',
  '',
  'published',
  false,
  2
),
(
  'friend-me',
  'Friend_Me',
  'Full-stack rescue dog adoption and curated pet supply shop platform with adoption workflow management, cart and order fulfillment, and an admin analytics dashboard.',
  'A MERN-stack web application connecting shelter dogs with adopters alongside an integrated pet supply storefront, wishlist/favorites, user portal, and administrative management console.',
  'Shelter adoption processes and pet supply ordering are often separated into static listings and manual inquiries without clear application lifecycle tracking or inventory management.',
  'Implemented an atomic adoption request lifecycle (preventing duplicate pending requests and updating dog status on approval), stock-bounded cart checkout, Joi request validation, rate limiting, and role-based admin analytics.',
  ARRAY['React', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'bcrypt', 'Joi', 'Helmet', 'Multer', 'Recharts'],
  ARRAY[
    'Searchable dog adoption directory with multi-faceted filters',
    'Multi-step adoption application and approval lifecycle tracking',
    'Pet supply storefront with persistent cart, stock control, and checkout',
    'User dashboard for adoption requests, orders, and saved favorites',
    'Admin console with adoption/order analytics and CRUD management'
  ],
  '',
  'https://github.com/mariamgameel/friend-me',
  '',
  'published',
  false,
  3
);

-- 3. Skills (CV-accurate, grouped into the 5 core categories)
INSERT INTO public.skills (name, category, subgroup, display_order, published) VALUES
  ('JavaScript', 'Programming Languages', 'Core', 1, true),
  ('PHP', 'Programming Languages', 'Core', 2, true),
  ('SQL', 'Programming Languages', 'Querying', 3, true),

  ('HTML5', 'Frontend Development', 'Markup & Styling', 1, true),
  ('CSS3', 'Frontend Development', 'Markup & Styling', 2, true),
  ('React', 'Frontend Development', 'UI Framework', 3, true),
  ('Tailwind CSS', 'Frontend Development', 'Styling', 4, true),
  ('Bootstrap', 'Frontend Development', 'Styling', 5, true),

  ('Node.js', 'Backend Development', 'Runtime', 1, true),
  ('Express.js', 'Backend Development', 'Framework', 2, true),
  ('PHP', 'Backend Development', 'Language', 3, true),
  ('Laravel', 'Backend Development', 'Framework', 4, true),
  ('RESTful APIs', 'Backend Development', 'Architecture', 5, true),

  ('MySQL', 'Databases', 'Relational', 1, true),
  ('PostgreSQL', 'Databases', 'Relational', 2, true),
  ('MongoDB', 'Databases', 'NoSQL', 3, true),

  ('JWT', 'Tools & Technologies', 'Authentication & Security', 1, true),
  ('Laravel Sanctum', 'Tools & Technologies', 'Authentication & Security', 2, true),
  ('Role-Based Access Control (RBAC)', 'Tools & Technologies', 'Authentication & Security', 3, true),
  ('OWASP Top 10', 'Tools & Technologies', 'Authentication & Security', 4, true),
  ('Ollama', 'Tools & Technologies', 'AI Integration', 5, true),
  ('Local LLM Integration', 'Tools & Technologies', 'AI Integration', 6, true),
  ('AI-Powered Chatbot Integration', 'Tools & Technologies', 'AI Integration', 7, true),
  ('RAG', 'Tools & Technologies', 'AI Integration', 8, true),
  ('Git', 'Tools & Technologies', 'Version Control', 9, true),
  ('GitHub', 'Tools & Technologies', 'Version Control', 10, true),
  ('Docker', 'Tools & Technologies', 'DevOps & CI/CD', 11, true),
  ('Kubernetes', 'Tools & Technologies', 'DevOps & CI/CD', 12, true),
  ('CI/CD Concepts', 'Tools & Technologies', 'DevOps & CI/CD', 13, true),
  ('AWS & Cloud', 'Tools & Technologies', 'Cloud', 14, true);

-- 4. Experiences
INSERT INTO public.experiences (
  role,
  organization,
  employment_type,
  start_date,
  end_date,
  description,
  highlights,
  display_order,
  published
) VALUES
(
  'AI-Powered Software Engineer Intern',
  'ACUD',
  'One-Month Internship',
  'Oct 2026',
  'Oct 2026',
  'Participated in the development of an AI-powered Human Resources Management System using PHP and Laravel.',
  ARRAY[
    'Participated in the development of an AI-powered Human Resources Management System using PHP and Laravel',
    'Contributed to backend development, RESTful API implementation, and application business logic',
    'Worked on AI-powered chatbot integration using locally hosted LLMs through Ollama'
  ],
  1,
  true
),
(
  'Full-Stack Developer Intern',
  'Nexus Design Studio',
  'Internship',
  'Feb 2025',
  'Oct 2025',
  'Contributed to full-stack web development across responsive frontend interfaces, backend logic, database operations, and API integration.',
  ARRAY[
    'Contributed to full-stack web development, working on both frontend interfaces and backend functionality',
    'Developed responsive user interfaces and implemented application features using modern web technologies',
    'Worked with backend logic, database operations, and API integration',
    'Collaborated with team members to implement requirements, troubleshoot issues, and improve application functionality',
    'Applied software development practices, including debugging, testing, and version control'
  ],
  2,
  true
);

-- 5. Education & Training
INSERT INTO public.education (
  degree,
  institution,
  start_year,
  end_year,
  description,
  highlights,
  display_order,
  published
) VALUES
(
  'Specialized Diploma in AI-Based Software Development',
  'Digilians',
  '2025',
  '2026',
  'Intensive technical training focused on full-stack engineering and AI integration.',
  ARRAY[
    'Full-Stack Development',
    'Database Management',
    'Software Engineering',
    'AI Integration'
  ],
  1,
  true
),
(
  'Bachelor of Education (B.Ed.) – Psychology Department',
  'Suez Canal University',
  '2019',
  '2023',
  'Academic foundation in Psychology strengthening analytical thinking, understanding of human behavior, and user-centered problem solving.',
  ARRAY[
    'Human behavior & cognitive research foundations',
    'Analytical reasoning and structured problem-solving'
  ],
  2,
  true
);

-- 6. Certifications & Courses (13 CV items; local images only when matching credential; no fabricated URLs)
INSERT INTO public.certifications (
  title,
  issuer,
  issue_date,
  credential_url,
  image_url,
  category,
  display_order,
  published
) VALUES
('AWS Cloud Practitioner', 'Amazon Web Services (AWS)', '', '', '/images/certs/aws-cloud-practitioner.png', 'Cloud & AWS', 1, true),
('AWS Certified Developer – Associate (DVA-C02)', 'Amazon Web Services (AWS)', '', '', '/images/certs/aws-developer-associate-badge.jpg', 'Cloud & AWS', 2, true),
('AWS Cloud Operations – Training and labs', 'Amazon Web Services (AWS)', '', '', '', 'Cloud & AWS', 3, true),
('Delivering Quality Work with Agility', 'Coursera, IBM', 'January 2026', '', '/images/certs/ibm-quality-agility.png', 'Agile & Quality', 4, true),
('Introduction to Front-End Development', 'Coursera, Meta', 'February 2026', '', '', 'Frontend', 5, true),
('Programming with JavaScript', 'Coursera, Meta', 'February 2026', '', '', 'Programming', 6, true),
('Version Control', 'Coursera, Meta', 'March 2026', '', '/images/certs/meta-version-control.png', 'Version Control', 7, true),
('React Basics', 'Coursera, Meta', 'April 2026', '', '/images/certs/meta-react-basics.png', 'Frontend', 8, true),
('Advanced React', 'Coursera, Meta', 'April 2026', '', '', 'Frontend', 9, true),
('Foundations of DevOps and Git', 'Coursera, Packt', 'May 2026', '', '/images/certs/packt-devops-git.png', 'DevOps & CI/CD', 10, true),
('Advanced Git and GitHub Practices', 'Coursera, Packt', 'May 2026', '', '', 'DevOps & CI/CD', 11, true),
('Advanced DevOps Tools and Practices', 'Coursera, Packt', 'June 2026', '', '', 'DevOps & CI/CD', 12, true),
('Build Automation and Continuous Integration', 'Coursera, Packt', 'June 2026', '', '/images/certs/packt-build-automation-ci.png', 'DevOps & CI/CD', 13, true);
