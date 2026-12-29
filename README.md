<<<<<<< HEAD
# ExamHall (core build)
Needs Node 20+ and PostgreSQL.

    cp .env.example backend/.env    # edit values
    cd backend && npm install && npx prisma migrate deploy && npm run seed && npm start
    cd frontend && npm install && npm run dev

Seed logins (password `Password123!`, change before real use): admin@exam.test, teacher@exam.test, student@exam.test

Included: JWT login and roles, MCQ/True-False exams, server timer, autosave, auto-grading, publishing, face/tab monitoring, live alerts.
Not included: written answers and AI grading, question banks, user management, analytics charts, CSV/PDF export, refresh tokens, audit logs, WebRTC, notifications, settings, React Router.
=======
💜 ExamHall

🚀 AI-Powered Online Examination & Proctoring Platform

✨ Smarter Exams. Secure Assessments. Better Learning. ✨

🌟 About the Project

ExamHall is a modern online examination and proctoring platform designed to simplify and transform the digital examination process. It provides a centralized environment for administrators, teachers and students to manage examinations, conduct assessments and monitor examination activities using modern web technologies and intelligent proctoring features.

✨ Key Features

- 🔐 Secure authentication and authorization
- 👥 Role-based access for Admin, Teacher and Student
- 📝 Online examination management
- ⏱️ Automated examination timer
- 💾 Automatic answer saving
- 📊 Automated examination evaluation
- 🎯 Instant result generation
- 🛡️ Online examination proctoring
- 👁️ Face monitoring using MediaPipe
- 🚨 Suspicious activity monitoring
- 🔄 Real-time communication using Socket.IO
- 📈 Examination management dashboard

🛠️ Tech Stack

Technology| Purpose
⚛️ React.js| Frontend
🎨 Tailwind CSS| UI Styling
⚡ Vite| Frontend Development
🟢 Node.js| Backend Runtime
🚀 Express.js| API Development
🗄️ PostgreSQL| Database
🔷 Prisma ORM| Database Management
🔑 JWT| Authentication
🔄 Socket.IO| Real-Time Communication
👁️ MediaPipe| Face Monitoring
🛡️ Helmet| API Security
📦 Zod| Data Validation

🏗️ Project Structure

ExamHall/
├── 📁 backend/
│   ├── 📁 src/
│   └── 📁 prisma/
│       ├── 📁 migrations/
│       ├── 📄 schema.prisma
│       └── 📄 seed.js
│
├── 📁 frontend/
│   └── 📁 src/
│
├── 🔒 .env.example
├── 🚫 .gitignore
└── 📘 README.md

🚀 Getting Started

1. Clone the Repository

git clone https://github.com/YOUR_USERNAME/online-examination-platform.git
cd online-examination-platform

2. Start the Backend

cd backend
npm install

Configure your environment variables in "backend/.env" using ".env.example" as a reference.

npx prisma migrate deploy
npm run seed
npm start

3. Start the Frontend

Open another terminal:

cd frontend
npm install
npm run dev

🌐 Application URLs

- 🎨 Frontend: http://localhost:5173
- ⚙️ Backend: Check the configured server port in your backend environment.
- 📚 API Documentation: Refer to the available backend API routes.

🔮 Future Enhancements

- 🧠 Advanced AI-powered suspicious activity detection
- 👤 Advanced facial recognition and identity verification
- 📊 Intelligent examination analytics
- 📄 Automated examination report generation
- 🎯 Advanced student performance analysis
- 🔍 Enhanced real-time proctoring
- 📱 Mobile-friendly examination experience

🎯 Our Vision

Making online examinations smarter, more secure and more efficient through modern technology and Artificial Intelligence.

👨‍💻 Developer

Suryadhas S

- 🎓 Computer Science Engineering Student
- 🤖 AI & Machine Learning Enthusiast
- 💻 Software Development Enthusiast
- 🚀 AI Engineer

---

💜 ExamHall

Transforming Examinations. Empowering Education.

⭐ If you like this project, don't forget to give it a star!

Made with ❤️ and innovation.
>>>>>>> 2cbbb232d72d2dbec708f05011d7da8f4d4d6e45
