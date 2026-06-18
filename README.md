# Smart Placement Tracker

## Project Description

Smart Placement Tracker is a MERN Stack web application developed to streamline campus placement activities. The system enables students to track job applications, evaluate resumes using an ATS Resume Scanner, and explore placement opportunities. Administrators can manage student records, monitor placement statistics, and publish recruitment drives through a centralized dashboard.

---

## Objectives

* Simplify placement management.
* Provide a centralized platform for students and administrators.
* Track placement applications and statuses.
* Evaluate resume quality using ATS scoring.
* Manage and publish placement opportunities.

---

## Technology Stack

### Frontend

* React.js
* React Router DOM
* Axios
* Recharts
* CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas
* Mongoose

### Authentication

* JSON Web Token (JWT)
* bcryptjs

---

## Features

### Student Module

* Student Registration
* Student Login
* Dashboard
* Application Tracking
* ATS Resume Scanner
* Placement Opportunities

### Admin Module

* Admin Login
* Student Management
* Placement Analytics Dashboard
* Opportunity Management

---

## Project Structure

```text
Smart-Placement-Tracker/

├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── README.md
└── package.json
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd smart-placement-tracker
```

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

### Backend (.env)

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=3000
```

### Frontend (.env)

```env
VITE_API_URL=your_backend_url/api
```

---

## Database

MongoDB Atlas is used as the cloud database for storing:

* Student Information
* Placement Applications
* Placement Opportunities
* Authentication Data

---

## Future Enhancements

* Resume Upload Feature
* Email Notifications
* Advanced Analytics
* Placement Report Generation

---

## Conclusion

Smart Placement Tracker provides an efficient solution for managing placement activities within educational institutions. The application improves transparency, organization, and accessibility for both students and placement administrators.

---

## Author

Sharvani Karnam

B.Tech – Artificial Intelligence & Machine Learning

Anurag University
