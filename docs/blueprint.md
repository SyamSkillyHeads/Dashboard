# **App Name**: Wiseman

## Core Features:

- Multi-Tenancy: Multi-tenant architecture to support colleges, companies, and individuals. Each client manages their own batches, tutors, students, questions, and results. Super Admin oversees all clients globally.
- Role-Based Access Control (RBAC): Role-Based Access Control with roles for Super Admin, Client Admin, Tutor, and Student, each with specific permissions and access levels.
- Automated Firebase Database & Schema: Automatic Firebase database setup and schema generation on initialization, ensuring all required collections and sub-collections are created and synced.
- Exam Execution: Exam execution interface supporting MCQs, descriptive answers with rich text and file/image uploads, and programming questions with Monaco Editor and Judge0 API integration.
- AI Question Creation: AI tool integrated with Gemini API to suggest new questions and validate difficulty, clarity, and topic alignment.
- Real-Time Notifications: Real-time notifications for reminders, announcements, or results published notices, displayed in the student dashboard.
- Advanced Analytics: Advanced analytics dashboards for students, tutors, client admins, and super admins, providing insights into performance and usage.

## Style Guidelines:

- Primary Color: Dark Indigo #4B0082 evokes intellect, focus, and depth.
- Background Color: Very Light Gray #F0F0F0 provides a clean, distraction-free testing environment.
- Accent Color: Soft Lavender #E6E6FA is calming and used for interactive elements.
- Font: Inter (sans-serif) ensures modern, clear readability.
- Hierarchy: Larger bold headlines and clean body text enhance readability.
- Simple, intuitive icons for question types, exams, analytics, and notifications.
- Grid-based, structured layout with minimal clutter.
- Subtle transitions and feedback effects (button clicks, panel toggles, success/error states).