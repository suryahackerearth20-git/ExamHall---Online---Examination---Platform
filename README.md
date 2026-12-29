# ExamHall (core build)
Needs Node 20+ and PostgreSQL.

    cp .env.example backend/.env    # edit values
    cd backend && npm install && npx prisma migrate deploy && npm run seed && npm start
    cd frontend && npm install && npm run dev

Seed logins (password `Password123!`, change before real use): admin@exam.test, teacher@exam.test, student@exam.test

Included: JWT login and roles, MCQ/True-False exams, server timer, autosave, auto-grading, publishing, face/tab monitoring, live alerts.
Not included: written answers and AI grading, question banks, user management, analytics charts, CSV/PDF export, refresh tokens, audit logs, WebRTC, notifications, settings, React Router.
