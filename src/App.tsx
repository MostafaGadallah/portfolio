import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { z } from 'zod'
import { useRevealMotion } from './motion'
import HeroScene from './HeroScene'
import ScrollOrbs from './ScrollOrbs'
import './App.css'

// Official brand marks, drawn from their published logo paths so the icons read as
// GitHub and LinkedIn at a glance instead of a generic globe.
function GitHubMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

function LinkedInMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  )
}


type ThemeMode = 'light' | 'dark'

type Project = {
  slug: string
  name: string
  tag: string
  summary: string
  description: string
  image: string
  mark?: string
  category: string[]
  tech: string[]
  keyFeatures: string[]
  github: string | null
  demo: string | null
  problem: string
  goals: string[]
  architecture: string[]
  userRoles: string[]
  workflows: string[]
  highlights: string[]
}

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Volunteering', href: '#volunteering' },
  { label: 'Contact', href: '#contact' },
]

const skillGroups = [
  {
    title: 'Backend Development',
    skills: [
      'Laravel',
      'PHP',
      'Node.js',
      'Express.js',
      'REST APIs',
      'API Design',
      'Authentication',
      'Authorization',
      'JWT',
      'RBAC',
      'Socket.IO',
      'MVC',
      'Backend Architecture',
      'Business Logic',
      'Validation',
      'Error Handling',
    ],
  },
  {
    title: 'Frontend Development',
    skills: [
      'React',
      'React Native',
      'Vite',
      'HTML',
      'CSS',
      'Tailwind CSS',
      'JavaScript',
      'TypeScript',
      'Responsive Design',
    ],
  },
  {
    title: 'Programming Languages',
    skills: ['PHP', 'JavaScript', 'TypeScript', 'Python', 'SQL'],
  },
  {
    title: 'Databases',
    skills: ['MySQL', 'PostgreSQL', 'Prisma ORM', 'Database Design'],
  },
  {
    title: 'Development Tools',
    skills: ['Git', 'GitHub', 'Postman', 'Docker', 'npm', 'Vite', 'VS Code'],
  },
  {
    title: 'Data & Analytics',
    skills: ['Power BI', 'DAX', 'SQL', 'Data Cleaning', 'Data Analysis', 'Dashboard Development'],
  },
  {
    title: 'AI',
    skills: ['Generative AI', 'AI API Integration', 'Gemini API', 'AI-powered Applications', 'AI Agents', 'Machine Learning fundamentals'],
  },
  {
    title: 'Engineering Practices',
    skills: [
      'RESTful API Design',
      'Authentication',
      'Authorization',
      'Role-Based Access Control',
      'Input Validation',
      'Error Handling',
      'Testing',
      'Environment Variables',
      'API Testing',
      'Production-oriented Architecture',
      'Deployment Preparation',
    ],
  },
]

const softSkills = [
  'Problem Solving',
  'Communication',
  'Teamwork',
  'Leadership',
  'Technical Support',
  'Collaboration',
  'Learning Agility',
  'Organization',
  'Responsibility',
]

const experience = [
  {
    company: 'FlyRank',
    role: 'Backend AI Engineering Intern',
    period: 'July 2026 – Present',
    details: [
      'Backend engineering work focused on practical software delivery.',
      'AI engineering workflows, API-driven development, and software problem solving.',
      'Exposure to real engineering collaboration and backend-focused product work.',
    ],
  },
  {
    company: 'DEPI - Digital Egypt Pioneers Initiative (MCIT)',
    role: 'Team Leader — Junior Data Analyst Trainee',
    period: '6 months',
    details: [
      'Team Leader for a group of 25 trainees, which was split into sub-teams.',
      'Training in data analysis, SQL, Power BI, DAX, and dashboard development.',
      'Focused on analytical thinking and data cleaning workflows.',
      'Presented as a training experience rather than a primary career identity.',
    ],
  },
  {
    company: 'CIB',
    role: 'Generative AI Summer Internship',
    period: 'July 2026',
    details: [
      'Worked in a professional banking ecosystem environment.',
      'Explored generative AI use cases and practical AI learning.',
      'Achieved CIB Day 1 Banking Ecosystem score of 10/10.',
    ],
  },
  {
    company: 'NTI – ITIDA',
    role: 'Python Training',
    period: '12 July 2026 – 06 August 2026',
    details: [
      'Completed 120-hour Python training program with strong technical results.',
      'Developed the Eco Reward project as part of the curriculum.',
      'Achieved a score of 94.5%.',
    ],
  },
]

const education = [
  {
    institution: 'Helwan University',
    degree: 'Bachelor of Computer Science',
    faculty: 'Faculty of Computers and Artificial Intelligence',
    period: '2025 – 2029',
    level: 'Second Year',
    gpa: '3.42 / 4.00',
    location: 'Cairo, Egypt',
    areas: ['Programming', 'Computer Science', 'Databases', 'Algorithms', 'Web Development', 'Software Engineering', 'Problem Solving'],
  },
]

const projects: Project[] = [
  {
    slug: 'ai-customer-support',
    name: 'AI Customer Support',
    tag: 'AI-powered customer support',
    summary: 'AI customer support application designed to assist users with customer inquiries and support workflows.',
    description: 'An AI-focused project exploring automated customer support workflows.',
    image: '/images/projects/ai-customer-support.jpg',
    category: ['AI', 'Backend', 'Full Stack'],
    tech: ['AI', 'API'],
    keyFeatures: ['AI-assisted support', 'Customer inquiry handling'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Handling repetitive customer inquiries can be time-consuming and difficult to scale.',
    goals: ['Explore AI-assisted customer support', 'Structure support workflows'],
    architecture: ['AI integration', 'Application API'],
    userRoles: ['Customer', 'Support'],
    workflows: ['Submit an inquiry', 'Receive AI-assisted support'],
    highlights: ['AI application concept', 'Customer support automation'],
  },
  {
    slug: 'ai-resume-analyzer',
    name: 'AI Resume Analyzer',
    tag: 'AI-powered resume analysis',
    summary: 'Resume analysis platform combining a frontend application, AI-generated feedback, and PostgreSQL-backed storage.',
    description: 'A full-stack AI project applying generative AI to practical resume review workflows.',
    image: '/images/projects/ai-resume-analyzer.jpg',
    category: ['AI', 'Full Stack', 'Backend'],
    tech: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Gemini API'],
    keyFeatures: ['Resume analysis', 'AI-generated feedback', 'Full-stack architecture', 'PostgreSQL integration'],
    github: 'https://github.com/MostafaGadallah/ai-resume-analyzer',
    demo: null,
    problem: 'Manual resume review can be time-consuming, making structured AI-assisted feedback useful.',
    goals: ['Build an AI-assisted review workflow', 'Integrate model outputs', 'Connect frontend and backend services'],
    architecture: ['React frontend', 'Express.js backend', 'PostgreSQL storage', 'Gemini API integration'],
    userRoles: ['User'],
    workflows: ['Submit resume information', 'Request AI analysis', 'Review generated feedback'],
    highlights: ['Gemini API integration', 'Full-stack application structure'],
  },
  {
    slug: 'api-gateway-platform',
    name: 'Developer API Gateway',
    tag: 'Backend API gateway',
    summary: 'Developer-focused API gateway project intended to organize API access and backend request handling.',
    description: 'A backend project focused on API access management and gateway workflows.',
    image: '/images/projects/api-gateway-platform.jpg',
    category: ['Backend', 'API'],
    tech: ['Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['API request handling', 'Centralized API access'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Applications integrating multiple services benefit from a consistent way to manage API requests.',
    goals: ['Explore centralized API access', 'Organize backend request handling'],
    architecture: ['Backend API layer', 'HTTP request handling'],
    userRoles: ['Developer', 'System'],
    workflows: ['Send API requests', 'Route requests through a centralized layer'],
    highlights: ['Backend-focused project', 'API architecture'],
  },
  {
    slug: 'api-monitoring',
    name: 'API Monitoring Platform',
    tag: 'Backend reliability and monitoring',
    summary: 'API monitoring dashboard with server testing, database integration, Dockerized PostgreSQL, and operational visibility.',
    description: 'A monitoring project focused on API health, backend reliability, and dashboard-based service visibility.',
    mark: '/images/marks/api-monitoring.svg',
    image: '/images/projects/api-monitoring.jpg',
    category: ['Backend', 'API', 'Full Stack'],
    tech: ['React', 'Express.js', 'PostgreSQL', 'Prisma', 'Docker'],
    keyFeatures: ['Monitoring dashboard', 'Server tests', 'Database integration', 'Dockerized PostgreSQL', 'Health monitoring'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Backend services need clear health indicators and reliable database connectivity.',
    goals: ['Track backend health', 'Build a monitoring dashboard', 'Validate service behavior'],
    architecture: ['React dashboard', 'Express.js backend', 'PostgreSQL', 'Prisma ORM', 'Docker'],
    userRoles: ['Developer', 'Administrator'],
    workflows: ['Review service health', 'Inspect monitoring information', 'Validate environment setup'],
    highlights: ['13 tests passed', 'Dashboard build passed', 'Docker PostgreSQL setup'],
  },
  {
    slug: 'campus-companion',
    name: 'Campus Companion',
    tag: 'Student campus platform',
    summary: 'Student-focused application designed to bring useful campus information and student workflows together.',
    description: 'A campus companion project focused on organizing student-facing information and campus-related activities.',
    mark: '/images/marks/campus-companion.svg',
    image: '/images/projects/campus-companion.jpg',
    category: ['Full Stack', 'Student Platform'],
    tech: ['React', 'Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Campus information', 'Student-focused workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Students may need to access campus-related information across different sources.',
    goals: ['Organize campus information', 'Provide a convenient student experience'],
    architecture: ['Frontend application', 'Backend API'],
    userRoles: ['Student'],
    workflows: ['Access campus information', 'Navigate student resources'],
    highlights: ['Student-focused application'],
  },
  {
    slug: 'delivery-tracking-app',
    name: 'Delivery Tracking App',
    tag: 'Logistics and delivery tracking',
    summary: 'Delivery tracking system with customer, driver, and admin roles, JWT authentication, role-based access control, and delivery workflows.',
    description: 'A logistics application focused on delivery lifecycle management, shipment tracking, and multi-role backend operations.',
    mark: '/images/marks/delivery-tracking-app.svg',
    image: '/images/projects/delivery-tracking-app.jpg',
    category: ['Backend', 'Mobile', 'Real-Time'],
    tech: ['Node.js', 'Express.js', 'Prisma', 'PostgreSQL', 'JWT', 'Zod', 'Socket.IO', 'React Native', 'Expo'],
    keyFeatures: ['Customer role', 'Driver role', 'Admin role', 'JWT authentication', 'RBAC', 'Tracking numbers', 'Delivery lifecycle'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Delivery workflows require reliable shipment status management and role-specific access.',
    goals: ['Model delivery lifecycle transitions', 'Support multi-role access', 'Organize delivery operations'],
    architecture: ['Node.js backend', 'Prisma and PostgreSQL', 'React Native client', 'Socket.IO communication layer'],
    userRoles: ['Customer', 'Driver', 'Admin'],
    workflows: ['Track shipment status', 'Manage delivery operations', 'Apply role-based permissions'],
    highlights: ['Typecheck completed', 'Build verification completed', '10/10 tests passed'],
  },
  {
    slug: 'ecommerce',
    name: 'E-commerce Platform',
    tag: 'Full-stack commerce platform',
    summary: 'E-commerce application with authentication, product catalog, shopping cart, orders, reviews, and admin workflows.',
    description: 'A full-stack commerce system focused on backend business logic, database modeling, authentication, and API validation.',
    image: '/images/projects/ecommerce.jpg',
    category: ['Full Stack', 'Backend', 'API'],
    tech: ['React', 'Vite', 'TypeScript', 'Express.js', 'Prisma', 'PostgreSQL', 'JWT', 'bcrypt', 'Zod'],
    keyFeatures: ['Authentication', 'Categories', 'Products', 'Cart', 'Orders', 'Reviews', 'Admin management', 'Backend validation'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'E-commerce applications require reliable business logic, secure authentication, and consistent order workflows.',
    goals: ['Implement authentication and authorization', 'Build commerce APIs', 'Model carts, orders, and reviews'],
    architecture: ['React frontend', 'Express.js backend', 'Prisma ORM', 'PostgreSQL', 'JWT authentication'],
    userRoles: ['Customer', 'Admin'],
    workflows: ['Browse products', 'Manage cart and orders', 'Review products', 'Handle admin operations'],
    highlights: ['Zod backend validation', 'JWT authentication', 'Database-driven commerce logic'],
  },
  {
    slug: 'event-management-platform',
    name: 'Event Management Platform',
    tag: 'Event planning and management',
    summary: 'Event management application intended to organize events and support event-related workflows.',
    description: 'A project focused on structuring event information and managing event operations through an application interface.',
    image: '/images/projects/event-management-platform.jpg',
    category: ['Full Stack', 'Backend'],
    tech: ['React', 'Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Event information management', 'Event-related workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Managing event details and related activities can become difficult without a centralized system.',
    goals: ['Organize event information', 'Structure event management workflows'],
    architecture: ['Frontend application', 'Backend API'],
    userRoles: ['User', 'Administrator'],
    workflows: ['View event information', 'Manage event details'],
    highlights: ['Event management application'],
  },
  {
    slug: 'expense-manager',
    name: 'Expense Manager',
    tag: 'Personal finance tracking',
    summary: 'Mobile expense management application built with Expo to organize personal spending and financial records.',
    description: 'A mobile application project focused on personal expense tracking and accessible financial management workflows.',
    image: '/images/projects/expense-manager.jpg',
    category: ['Mobile', 'Finance'],
    tech: ['React Native', 'Expo', 'TypeScript'],
    keyFeatures: ['Expense tracking', 'Expense organization', 'Mobile interface'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Tracking daily expenses manually can make it harder to understand spending habits.',
    goals: ['Provide a convenient expense tracking experience', 'Organize personal financial records'],
    architecture: ['React Native application', 'Expo development environment'],
    userRoles: ['User'],
    workflows: ['Record expenses', 'Review expense information'],
    highlights: ['Expo mobile application', 'SDK 57 project'],
  },
  {
    slug: 'gym-management-ai',
    name: 'Gym Management AI',
    tag: 'AI-assisted gym management',
    summary: 'Gym management project concept combining fitness-related workflows with potential AI-assisted features.',
    description: 'An application concept for organizing gym-related information and exploring AI-assisted fitness workflows.',
    image: '/images/projects/gym-management-ai.jpg',
    category: ['AI', 'Full Stack'],
    tech: ['AI', 'REST API'],
    keyFeatures: ['Gym management workflows', 'AI-assisted functionality'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Gym operations can involve multiple types of information that benefit from organized digital workflows.',
    goals: ['Structure gym-related information', 'Explore AI-assisted functionality'],
    architecture: ['Application layer', 'API integration'],
    userRoles: ['Member', 'Administrator'],
    workflows: ['Access gym-related information', 'Manage gym information'],
    highlights: ['AI-oriented project concept'],
  },
  {
    slug: 'job-application-tracker',
    name: 'Job Application Tracker',
    tag: 'Career application management',
    summary: 'Application tracking project intended to organize job opportunities and monitor application progress.',
    description: 'A career management application focused on keeping job application information organized.',
    image: '/images/projects/job-application-tracker.jpg',
    category: ['Full Stack', 'Productivity'],
    tech: ['React', 'Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Application tracking', 'Job status organization'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Managing multiple job applications can make it difficult to keep track of statuses and follow-ups.',
    goals: ['Centralize job application information', 'Organize application progress'],
    architecture: ['Frontend application', 'Backend API'],
    userRoles: ['User'],
    workflows: ['Record job applications', 'Review application progress'],
    highlights: ['Career productivity application'],
  },
  {
    slug: 'learning-management-system',
    name: 'Learning Management System',
    tag: 'Digital learning platform',
    summary: 'Learning platform project intended to organize educational content and learning-related workflows.',
    description: 'An LMS-oriented application focused on structuring learning resources and course-related activities.',
    image: '/images/projects/learning-management-system.jpg',
    category: ['Full Stack', 'Education'],
    tech: ['React', 'Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Learning content organization', 'Course-related workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Learning resources and course activities benefit from being organized in one accessible platform.',
    goals: ['Structure educational content', 'Support learning-related workflows'],
    architecture: ['Frontend application', 'Backend API'],
    userRoles: ['Student', 'Instructor', 'Administrator'],
    workflows: ['Access learning resources', 'Navigate course content'],
    highlights: ['Education-focused application'],
  },
  {
    slug: 'project-management-app',
    name: 'Project Management App',
    tag: 'Project and task organization',
    summary: 'Project management application intended to organize project information, tasks, and team workflows.',
    description: 'A productivity project focused on organizing work and making project-related information easier to manage.',
    image: '/images/projects/project-management-app.jpg',
    category: ['Full Stack', 'Productivity'],
    tech: ['React', 'Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Project organization', 'Task management workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Project work can become difficult to coordinate when tasks and information are scattered.',
    goals: ['Organize project information', 'Structure task-related workflows'],
    architecture: ['Frontend application', 'Backend API'],
    userRoles: ['Team Member', 'Administrator'],
    workflows: ['View project information', 'Organize tasks'],
    highlights: ['Productivity-focused application'],
  },
  {
    slug: 'realtime-chat',
    name: 'Real-Time Chat',
    tag: 'Real-time messaging',
    summary: 'Chat application project focused on real-time communication and messaging workflows.',
    description: 'A communication application concept focused on exchanging messages with real-time updates.',
    mark: '/images/marks/realtime-chat.svg',
    image: '/images/projects/realtime-chat.jpg',
    category: ['Real-Time', 'Backend', 'Full Stack'],
    tech: ['Node.js', 'Express.js', 'Socket.IO'],
    keyFeatures: ['Messaging workflows', 'Real-time communication'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Traditional request-based communication does not provide the same immediate updates as real-time messaging.',
    goals: ['Explore real-time communication', 'Structure messaging workflows'],
    architecture: ['Backend server', 'Socket.IO communication layer'],
    userRoles: ['User'],
    workflows: ['Exchange messages', 'Receive real-time updates'],
    highlights: ['Real-time communication focus'],
  },
  {
    slug: 'social-media',
    name: 'Social Media API',
    tag: 'Social networking backend',
    summary: 'Social media backend project focused on API-driven interactions and social application workflows.',
    description: 'A backend-oriented social platform project centered on organizing social data and API operations.',
    image: '/images/projects/social-media.jpg',
    category: ['Backend', 'API'],
    tech: ['Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['Social application APIs', 'Data management workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Social applications need structured APIs to support interactions and manage application data.',
    goals: ['Structure social platform endpoints', 'Organize backend operations'],
    architecture: ['Backend API', 'HTTP endpoints'],
    userRoles: ['User'],
    workflows: ['Interact with social application data', 'Access API endpoints'],
    highlights: ['Backend API project'],
  },
  {
    slug: 'url-shortener-api',
    name: 'URL Shortener API',
    tag: 'Link management API',
    summary: 'Backend API project for creating and managing shortened URLs.',
    description: 'A backend-focused application exploring URL generation, link management, and HTTP redirect workflows.',
    mark: '/images/marks/url-shortener-api.svg',
    image: '/images/projects/url-shortener-api.jpg',
    category: ['Backend', 'API'],
    tech: ['Node.js', 'Express.js', 'REST API'],
    keyFeatures: ['URL shortening', 'Short-link management', 'Redirect workflows'],
    github: 'https://github.com/MostafaGadallah',
    demo: null,
    problem: 'Long URLs can be inconvenient to share and manage.',
    goals: ['Create shortened links', 'Handle redirect requests', 'Structure URL-related API endpoints'],
    architecture: ['Express.js backend', 'REST API'],
    userRoles: ['User'],
    workflows: ['Submit a long URL', 'Generate a short link', 'Redirect to the original URL'],
    highlights: ['Backend API project', 'URL redirection workflow'],
  },
];

const certifications = [
  { title: 'NTI – ITIDA', subtitle: 'Python Training', detail: '120 hours • Score: 94.5%', date: '12 July 2026 – 06 August 2026' },
  { title: 'DECI', subtitle: 'Level 2', detail: 'November 2023', date: 'Training participation' },
  { title: 'DECI', subtitle: 'Level 3 – Web Development', detail: 'October 2024', date: 'Web development training' },
  { title: 'Cisco Networking Academy', subtitle: 'Cybersecurity Essentials', detail: 'Training participation', date: 'Cybersecurity' },
  { title: 'CodeMZ', subtitle: 'Python & AI Agents', detail: 'AI agents learning', date: 'Technical training' },
  { title: 'Creativa', subtitle: 'Machine Learning', detail: 'ML fundamentals', date: 'Machine learning track' },
  { title: 'ITIDA / eYouth', subtitle: 'Freelancing', detail: 'Career training', date: 'Professional skills' },
  { title: 'Code Plus', subtitle: '.NET', detail: 'Programming training', date: 'Technical program' },
  { title: 'HumaVolve', subtitle: 'Backend PHP Laravel', detail: 'Backend training', date: 'Laravel learning' },
]

const volunteerActivities: { org: string; role: string; description: string; period?: string }[] = [
  {
    org: 'EMP',
    role: 'Head of the Central IT Chapter',
    period: 'Oct 2026 – Present',
    description: "Heads the chapter's IT team and runs its technical work.",
  },
  {
    org: 'MSP',
    role: 'Head of the Front-End Committee',
    period: 'Oct 2026 – Present',
    description: 'Leads the Front-End Committee and its technical work.',
  },
  {
    org: 'GDG / GDGoC NCTU',
    role: 'Web Core Team',
    description: 'Developer community involvement through events, technical support, and community activities.',
  },
  {
    org: '180 Daraga',
    role: 'Technical and logistics involvement',
    description: 'Support around technical coordination, logistics, team collaboration, and practical problem solving.',
  },
  {
    org: 'Egyptian Red Crescent',
    role: 'Volunteer participation',
    description: 'Community engagement and service-oriented involvement in humanitarian activities.',
  },
  {
    org: 'Resala Charity Market',
    role: 'Volunteer & community support',
    description: 'Community service and support-oriented involvement with a focus on teamwork and responsibility.',
  },
]

const achievements = [
  'NTI Python training score: 94.5%',
  'CIB Banking Ecosystem score: 10/10',
  'Helwan University GPA: 3.42/4.00',
  'Multiple technical training programs completed',
  'Production-oriented portfolio development',
  'Backend AI Engineering Internship',
  'Full-stack application development',
  'Real-time application development',
  'API and backend engineering projects',
]

const services = [
  'Backend Development',
  'REST API Development',
  'Full Stack Development',
  'Laravel / PHP Development',
  'Node.js / Express Development',
  'Database Development',
  'AI Integration',
  'Real-Time Applications',
]

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name.'),
  email: z.string().email('Please enter a valid email address.'),
  subject: z.string().min(3, 'Please add a subject.'),
  message: z.string().min(12, 'Please share a few more details.'),
})

type ContactFormValues = z.infer<typeof contactSchema>

function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') {
      return 'light'
    }

    const saved = window.localStorage.getItem('portfolio-theme') as ThemeMode | null
    if (saved === 'light' || saved === 'dark') {
      return saved
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => {
        const root = document.documentElement
        root.classList.add('theme-switching')
        window.setTimeout(() => root.classList.remove('theme-switching'), 320)
        setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
      }}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="section-header">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const hasGithub = Boolean(project.github)
  const hasDemo = Boolean(project.demo)

  return (
    <article className="project-card" data-slug={project.slug}>
      {project.image ? (
        <div className="project-image-wrap">
          <img src={project.image} alt={`${project.name} interface`} className="project-image" loading="lazy" />
        </div>
      ) : null}
      <div className="project-content">
        {project.mark ? (
          <span
            className="project-mark"
            aria-hidden="true"
            style={{ WebkitMaskImage: `url(${project.mark})`, maskImage: `url(${project.mark})` }}
          />
        ) : null}
        <span className="project-tag">{project.tag}</span>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>

        <div className="project-tech-list">
          {project.tech.slice(0, 4).map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>

        <ul className="feature-bullets">
          {project.keyFeatures.slice(0, 3).map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>

        <div className="card-actions">
          {hasGithub ? (
            <a href={project.github!} target="_blank" rel="noreferrer" className="btn btn-secondary">
              GitHub <ExternalLink size={15} />
            </a>
          ) : (
            <span className="inline-placeholder">GitHub coming soon</span>
          )}
          {hasDemo ? (
            <a href={project.demo!} target="_blank" rel="noreferrer" className="btn btn-primary">
              Live Demo <ArrowRight size={15} />
            </a>
          ) : (
            <Link to={`/projects/${project.slug}`} className="btn btn-primary">
              Case Study <ChevronRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeHref, setActiveHref] = useState('#home')
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null)

    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (current) {
          setActiveHref(`#${current.target.id}`)
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    panelRef.current?.querySelector<HTMLAnchorElement>('.nav-links a')?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }
      setIsOpen(false)
      toggleRef.current?.focus({ preventScroll: true })
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) {
        return
      }
      if (panelRef.current?.contains(target) || toggleRef.current?.contains(target)) {
        return
      }
      setIsOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <nav className="nav container" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="Mostafa Mahmoud home">
          <img className="brand-mark" src="/images/brand/mostafa-mark.svg" alt="" width={34} height={34} />
          <span className="brand-text">Mostafa Mahmoud</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={isOpen}
          aria-controls="site-nav-panel"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          ref={toggleRef}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`nav-panel ${isOpen ? 'is-open' : ''}`} id="site-nav-panel" ref={panelRef}>
          <div className="nav-links">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={activeHref === item.href ? 'is-active' : undefined}
                aria-current={activeHref === item.href ? 'true' : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="nav-actions">
            <ThemeToggle />
            <a href="#projects" className="btn btn-primary nav-cta">
              View My Work
            </a>
          </div>
        </div>
      </nav>
    </header>
  )
}

function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = () => {
    setSubmitted(true)
    reset()
  }

  return (
    <div className="contact-box">
      <form onSubmit={handleSubmit(onSubmit)} className="contact-form" noValidate>
        <div className="field-row">
          <label>
            <span>Name</span>
            <input type="text" {...register('name')} placeholder="Your name" aria-invalid={Boolean(errors.name)} />
            {errors.name && <small>{errors.name.message}</small>}
          </label>
          <label>
            <span>Email</span>
            <input type="email" {...register('email')} placeholder="your@email.com" aria-invalid={Boolean(errors.email)} />
            {errors.email && <small>{errors.email.message}</small>}
          </label>
        </div>

        <label>
          <span>Subject</span>
          <input type="text" {...register('subject')} placeholder="Project inquiry" aria-invalid={Boolean(errors.subject)} />
          {errors.subject && <small>{errors.subject.message}</small>}
        </label>

        <label>
          <span>Message</span>
          <textarea {...register('message')} placeholder="Tell me about your project, role, or opportunity..." aria-invalid={Boolean(errors.message)} />
          {errors.message && <small>{errors.message.message}</small>}
        </label>

        <button type="submit" className="btn btn-primary submit-btn">
          Send Message <ArrowRight size={15} />
        </button>
        {submitted && <p className="form-success">Thanks! This frontend form is ready for email integration with your preferred backend or email provider.</p>}
      </form>
    </div>
  )
}

function HomePage() {
  const [filter, setFilter] = useState('All')
  const gridRef = useRef<HTMLDivElement>(null)
  const previousPositions = useRef(new Map<string, DOMRect>())
  // A chip only earns its place when something sits behind it: the curated order,
  // minus any filter that no project actually matches.
  const projectFilters = ['All', 'Backend', 'Full Stack', 'Mobile', 'AI', 'API', 'Real-Time', 'Node.js', 'React'].filter(
    (filterName) =>
      filterName === 'All' ||
      projects.some((project) => project.category.includes(filterName) || project.tech.includes(filterName)),
  )

  const matchedProjects =
    filter === 'All'
      ? projects
      : projects.filter((project) => project.category.includes(filter) || project.tech.includes(filter))

  // Never render an empty grid: if a filter somehow matches nothing, show everything.
  const filteredProjects = matchedProjects.length > 0 ? matchedProjects : projects

  const changeFilter = (nextFilter: string) => {
    const grid = gridRef.current
    const positions = new Map<string, DOMRect>()

    if (grid) {
      grid.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
        const slug = card.dataset.slug
        if (slug) {
          positions.set(slug, card.getBoundingClientRect())
        }
      })
    }

    previousPositions.current = positions
    setFilter(nextFilter)
  }

  // keep the cards that survive a filter change moving instead of teleporting
  useLayoutEffect(() => {
    const grid = gridRef.current
    const previous = previousPositions.current
    previousPositions.current = new Map()

    if (!grid || previous.size === 0 || typeof grid.animate !== 'function') {
      return
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    grid.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
      const slug = card.dataset.slug
      const before = slug ? previous.get(slug) : undefined

      if (!before) {
        return
      }

      const after = card.getBoundingClientRect()
      const deltaX = before.left - after.left
      const deltaY = before.top - after.top

      if (deltaX === 0 && deltaY === 0) {
        return
      }

      card.animate(
        [{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: 'none' }],
        { duration: 340, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
      )
    })
  }, [filter])

  return (
    <>
      <ScrollOrbs />
      <Navbar />

      <main>
        <section className="hero-section container" id="home">
          <HeroScene />
          <div className="hero-copy">
            <span className="eyebrow">Computer Science Student | Backend Developer | Full Stack Developer</span>
            <h1>Mostafa Mahmoud</h1>
            <p className="hero-summary">
              Building production-oriented backend and full-stack applications with real-world business logic, APIs, databases, authentication, and modern technologies.
            </p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">
                View My Projects <ArrowRight size={16} />
              </a>
              <a href="/Mostafa-Gadallah-Full-Stack-Resume.pdf" target="_blank" rel="noreferrer" className="btn btn-secondary">
                Download CV
              </a>
              <a href="#contact" className="btn btn-ghost">
                Let&apos;s Talk
              </a>
            </div>

            <div className="social-row" aria-label="Social links">
              <a href="https://github.com/MostafaGadallah" target="_blank" rel="noreferrer" aria-label="GitHub profile">
                <GitHubMark size={18} />
              </a>
              <a href="https://www.linkedin.com/in/mostafa-gadallah/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
                <LinkedInMark size={18} />
              </a>
              <a href="mailto:m.mahmoud10907@gmail.com" aria-label="Email Mostafa Mahmoud">
                <Mail size={18} />
              </a>
            </div>

            <div className="tech-indicators" aria-label="Technology stack overview">
              <span>Node.js</span>
              <span>Express.js</span>
              <span>PostgreSQL</span>
              <span>Prisma</span>
              <span>React</span>
            </div>
          </div>

          <div className="profile-panel" aria-label="Profile card">
            <figure className="profile-portrait">
              <img src="/images/profile/profile.jpg" alt="Mostafa Mahmoud" />
              <figcaption className="profile-portrait-tag">
                <span className="dot" aria-hidden="true" /> Open to internships and junior roles
              </figcaption>
            </figure>
            <div className="profile-meta">
              <h3>Backend-focused software engineer in training</h3>
              <ul>
                <li>
                  <MapPin size={16} /> Cairo / Giza, Egypt
                </li>
                <li>
                  <GitHubMark size={16} /> github.com/MostafaGadallah
                </li>
                <li>
                  <Mail size={16} /> m.mahmoud10907@gmail.com
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="about" className="section container">
          <SectionHeader
            eyebrow="About"
            title="Software engineering student with a backend-first mindset"
            description="Mostafa Mahmoud is a second-year Computer Science student at Helwan University, with a strong interest in software engineering, backend systems, APIs, database design, authentication, and real-world product logic."
          />

          <div className="about-grid">
            <div className="about-copy">
              <p>
                He enjoys solving backend problems, designing APIs, building authentication and authorization layers, and creating applications grounded in real business logic.
              </p>
              <p>
                Mostafa’s strongest interests include backend architecture, REST APIs, database design, authorization, business logic, AI integration, real-time systems, and problem solving. He prefers engineering challenges that involve reliability, maintainability, and production-minded implementation.
              </p>
              <p>
                He chose Laravel because of his familiarity with PHP and because it provides a strong ecosystem for building structured backend applications, APIs, Blade and Livewire experiences, and integrations with modern frontend technologies. He is also expanding his experience with Node.js and Express.js for backend services.
              </p>
            </div>

            <aside className="info-panel">
              <h3>Profile Information</h3>
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>Mostafa Mahmoud</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>Computer Science Student / Backend Developer / Full Stack Developer</dd>
                </div>
                <div>
                  <dt>University</dt>
                  <dd>Helwan University</dd>
                </div>
                <div>
                  <dt>Faculty</dt>
                  <dd>Computers and Artificial Intelligence</dd>
                </div>
                <div>
                  <dt>Academic Level</dt>
                  <dd>2nd Year</dd>
                </div>
                <div>
                  <dt>Expected Graduation</dt>
                  <dd>2029</dd>
                </div>
                <div>
                  <dt>GPA</dt>
                  <dd>3.42 / 4.00</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>Cairo / Giza, Egypt</dd>
                </div>
                <div>
                  <dt>Primary Track</dt>
                  <dd>Software Engineering / Backend Development</dd>
                </div>
                <div>
                  <dt>Additional Areas</dt>
                  <dd>Data Analysis / AI / Python</dd>
                </div>
                <div>
                  <dt>Languages</dt>
                  <dd>Arabic / English</dd>
                </div>
                <div>
                  <dt>English Level</dt>
                  <dd>B1</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd><a href="mailto:m.mahmoud10907@gmail.com">m.mahmoud10907@gmail.com</a></dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd><a href="tel:+201024355185">+201024355185</a></dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section id="skills" className="section container">
          <SectionHeader
            eyebrow="Skills"
            title="Technical strengths across backend, full-stack, data, and AI"
            description="The focus stays on software engineering and backend development, with additional experience in data analysis, Python, Power BI, and AI-powered application design."
          />

          <div className="skills-grid">
            {skillGroups.map((group) => (
              <div key={group.title} className="skill-card">
                <h3>{group.title}</h3>
                <div className="badge-wrap">
                  {group.skills.map((skill) => (
                    <span key={skill} className="skill-badge">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="soft-skills-block">
            <h3>Soft Skills</h3>
            <div className="badge-wrap">
              {softSkills.map((skill) => (
                <span key={skill} className="skill-badge alt-badge">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="section container">
          <SectionHeader
            eyebrow="Experience"
            title="Practical development experience and technical training"
            description="Mostafa’s experience spans backend work, AI engineering, and data-focused training, while staying centered on software engineering and backend development."
          />

          <div className="timeline">
            {experience.map((item) => (
              <article key={`${item.company}-${item.role}`} className="timeline-item">
                <div className="timeline-dot" aria-hidden="true" />
                <div className="timeline-content">
                  <div className="timeline-header">
                    <div>
                      <h3>{item.company}</h3>
                      <p>{item.role}</p>
                    </div>
                    <span>{item.period}</span>
                  </div>
                  <ul>
                    {item.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="education" className="section container">
          <SectionHeader
            eyebrow="Education"
            title="Helwan University — Computer Science"
            description="Academic work grounded in problem solving, programming, databases, algorithms, software engineering, and modern web technologies."
          />

          <div className="education-card">
            <div className="education-header">
              <div>
                <span className="eyebrow">Bachelor of Computer Science</span>
                <h3>{education[0].institution}</h3>
              </div>
              <div className="education-badges">
                <span>{education[0].level}</span>
                <span>{education[0].gpa}</span>
              </div>
            </div>
            <div className="education-details">
              <div>
                <Building2 size={18} /> <span>Faculty: {education[0].faculty}</span>
              </div>
              <div>
                <CalendarIcon /> <span>Period: {education[0].period}</span>
              </div>
              <div>
                <MapPin size={18} /> <span>Location: {education[0].location}</span>
              </div>
            </div>
            <div className="badge-wrap">
              {education[0].areas.map((item) => (
                <span key={item} className="skill-badge">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section container">
          <SectionHeader
            eyebrow="Projects"
            title="Strong portfolio projects built around backend logic and product thinking"
            description="Each project focuses on production-minded architecture, database design, authentication, validation, real-time behavior, or AI application workflows."
          />

          <div className="filter-row" aria-label="Project filters">
            {projectFilters.map((filterName) => (
              <button
                key={filterName}
                type="button"
                className={filter === filterName ? 'filter-chip active' : 'filter-chip'}
                onClick={() => changeFilter(filterName)}
              >
                {filterName}
              </button>
            ))}
          </div>

          <div className="project-grid" ref={gridRef}>
            {filteredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>

        <section className="section container">
          <SectionHeader
            eyebrow="Services"
            title="Backend and full-stack services aligned with real product work"
            description="Mostafa focuses on practical software engineering work across backend systems, API design, databases, and AI-enabled product experiences."
          />

          <div className="service-grid">
            {services.map((service) => (
              <article key={service} className="service-card">
                <CheckCircle2 size={18} />
                <span>{service}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="certifications" className="section container">
          <SectionHeader
            eyebrow="Certifications & Training"
            title="Technical growth through hands-on learning and industry-oriented programs"
            description="The training record reflects a combination of backend, data, AI, programming, and professional development work."
          />

          <div className="cert-grid">
            {certifications.map((cert) => (
              <article key={`${cert.title}-${cert.subtitle}`} className="cert-card">
                <div className="cert-mark">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h3>{cert.title}</h3>
                  <p className="cert-subtitle">{cert.subtitle}</p>
                  <p>{cert.detail}</p>
                  <span>{cert.date}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="volunteering" className="section container">
          <SectionHeader
            eyebrow="Volunteering & Leadership"
            title="Community involvement and team-oriented responsibility"
            description="Mostafa’s community work reflects technical support, logistics coordination, leadership development, and a willingness to contribute beyond individual coding work."
          />

          <div className="vol-grid">
            {volunteerActivities.map((item) => (
              <article key={item.org} className="vol-card">
                <HeartHandshake size={20} />
                <div className="vol-head">
                  <h3>{item.org}</h3>
                  {item.period ? <span className="vol-period">{item.period}</span> : null}
                </div>
                <p className="vol-role">{item.role}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section container">
          <SectionHeader
            eyebrow="Achievements"
            title="Verified milestones and technical momentum"
            description="These accomplishments reflect consistent learning, strong performance, and practical software engineering progress."
          />

          <div className="achievement-grid">
            {achievements.map((item) => (
              <div key={item} className="achievement-item">
                <Sparkles size={16} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="section container contact-section">
          <SectionHeader
            eyebrow="Contact"
            title="Let’s build something useful"
            description="Whether it’s an internship, a junior backend or full-stack role, a project, or a technical conversation, Mostafa is open to talking about it."
          />

          <div className="contact-layout">
            <div className="contact-info">
              <div className="contact-item">
                <Mail size={18} />
                <div>
                  <span>Email</span>
                  <a href="mailto:m.mahmoud10907@gmail.com">m.mahmoud10907@gmail.com</a>
                </div>
              </div>
              <div className="contact-item">
                <Phone size={18} />
                <div>
                  <span>Phone</span>
                  <a href="tel:+201024355185">+201024355185</a>
                </div>
              </div>
              <div className="contact-item">
                <GitHubMark size={18} />
                <div>
                  <span>GitHub</span>
                  <a href="https://github.com/MostafaGadallah" target="_blank" rel="noreferrer">github.com/MostafaGadallah</a>
                </div>
              </div>
              <div className="contact-item">
                <LinkedInMark size={18} />
                <div>
                  <span>LinkedIn</span>
                  <a href="https://www.linkedin.com/in/mostafa-gadallah/" target="_blank" rel="noreferrer">linkedin.com/in/mostafa-gadallah</a>
                </div>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <h3>Mostafa Mahmoud</h3>
            <p>Computer Science Student | Backend Developer | Full Stack Developer</p>
            <p className="footer-copy">Focused on backend systems, production-ready APIs, data-driven products, and practical software engineering.</p>
          </div>

          <div>
            <h4>Navigation</h4>
            <div className="footer-links">
              {navItems.map((item) => (
                <a key={item.label} href={item.href}>{item.label}</a>
              ))}
            </div>
          </div>

          <div>
            <h4>Connect</h4>
            <div className="footer-links">
              <a href="https://github.com/MostafaGadallah" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/mostafa-gadallah/" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="mailto:m.mahmoud10907@gmail.com">Email</a>
              <a href="tel:+201024355185">Phone</a>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 2026 Mostafa Mahmoud. All rights reserved.</span>
          <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to top
          </button>
        </div>
      </footer>
    </>
  )
}

function ProjectDetailsPage() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  if (!project) {
    return (
      <div className="page-shell container not-found">
        <h1>Project not found</h1>
        <Link to="/" className="btn btn-primary">
          Return home
        </Link>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="project-detail container">
        <div className="detail-hero">
          <div>
            <span className="eyebrow">Project case study</span>
            <h1>{project.name}</h1>
            <p>{project.summary}</p>
            <div className="project-tech-list detail-tech">
              {project.tech.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
            <div className="card-actions detail-actions">
              {project.github && (
                <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  GitHub <ExternalLink size={15} />
                </a>
              )}
              {project.demo ? (
                <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-primary">
                  Live Demo <ArrowRight size={15} />
                </a>
              ) : (
                <span className="inline-placeholder">Demo coming soon</span>
              )}
            </div>
          </div>
          <img src={project.image} alt={`${project.name} project visual`} />
        </div>

        <section className="detail-section">
          <h2>Overview</h2>
          <p>{project.description}</p>
        </section>

        <section className="detail-section two-col">
          <div>
            <h3>Problem</h3>
            <p>{project.problem}</p>
          </div>
          <div>
            <h3>Goals</h3>
            <ul>
              {project.goals.map((goal) => (
                <li key={goal}>{goal}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="detail-section two-col">
          <div>
            <h3>Architecture</h3>
            <ul>
              {project.architecture.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>User roles</h3>
            <ul>
              {project.userRoles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="detail-section">
          <h3>Core workflows</h3>
          <ul>
            {project.workflows.map((workflow) => (
              <li key={workflow}>{workflow}</li>
            ))}
          </ul>
        </section>

        <section className="detail-section">
          <h3>Key highlights</h3>
          <div className="achievement-grid">
            {project.highlights.map((highlight) => (
              <div key={highlight} className="achievement-item">
                <CheckCircle2 size={16} />
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="detail-nav">
          <Link to="/" className="btn btn-secondary">
            <ChevronRight size={15} className="chevron-back" /> Back to portfolio
          </Link>
          <Link to="/#projects" className="btn btn-primary">
            Explore more projects
          </Link>
        </div>
      </main>
    </div>
  )
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        window.requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
        return
      }
    }

    window.scrollTo({ top: 0, left: 0 })
  }, [pathname, hash])

  return null
}

function App() {
  useRevealMotion()

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
      </Routes>
    </BrowserRouter>
  )
}

function CalendarIcon() {
  return (
    <span className="calendar-icon" aria-hidden="true">
      <span className="calendar-top" />
      <span className="calendar-line" />
    </span>
  )
}

export default App
