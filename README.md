# 🗂️ Full Stack Task Manager Application

## 📌 Overview
This is a full stack Task Manager web application designed to help users manage their daily tasks efficiently. Users can create, update, delete, and track tasks with different statuses like Pending and Completed. The system provides a simple, responsive, and user-friendly interface along with secure backend and database support.

The project follows a client-server architecture where the frontend handles user interaction, the backend processes business logic, and the database stores all task-related data permanently.

---

## 🎯 Features
- User Registration and Login System (Authentication)
- Add new tasks with title and description
- Update existing tasks
- Delete tasks permanently
- Mark tasks as Completed or Pending
- View all tasks in organized format
- Responsive design for mobile and desktop
- Real-time updates of task status

---

## 🛠️ Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript
- React.js (or your framework if used)

### Backend
- Node.js / Express.js (or Java Spring Boot if used)

### Database
- MySQL / MongoDB

### Tools
- VS Code / IntelliJ IDEA
- Git & GitHub
- Postman (for API testing)

---

## 🏗️ System Architecture
The system is divided into 3 main layers:

1. Frontend Layer  
   - Handles user interface and interactions  
   - Displays tasks and forms  

2. Backend Layer  
   - Handles logic, API requests, authentication  
   - Processes data from frontend  

3. Database Layer  
   - Stores user data and tasks  
   - Performs CRUD operations  

---


## ⚙️ Installation & Setup

Step 1: Clone the Repository  
git clone https://github.com/your-username/task-manager.git  

Step 2: Backend Setup  
cd backend  
npm install  
npm start  

Step 3: Frontend Setup  
cd frontend  
open index.html  

Step 4: Database Setup  
- Create a database in MySQL or MongoDB  
- Import the schema file from /database/schema.sql  
- Update database connection details in backend configuration file  

---

## 🔌 API Endpoints

GET /tasks → Get all tasks  
POST /tasks → Create new task  
PUT /tasks/:id → Update a task  
DELETE /tasks/:id → Delete a task  
  
---

## 🚀 Working Flow
User registers or logs in  
User accesses dashboard  
User adds new tasks  
Tasks are stored in database  
User updates or deletes tasks  
System reflects changes instantly  

---

## ⚠️ Challenges Faced
Backend and frontend integration issues  
API connection errors  
Authentication handling problems  
Database connectivity issues  
GitHub upload and credential problems  

---

## 💡 Solutions Implemented
Used REST APIs for smooth communication  
Fixed authentication using secure methods  
Debugged backend and frontend step by step  
Used GitHub Personal Access Token for authentication  
Structured code into modules for better management  

---

## 📈 Future Enhancements
AI-based smart task suggestions  
Reminder notifications for tasks  
Cloud deployment (AWS / Firebase)  
Mobile application version  
Team collaboration feature  

---

## 👨‍💻 Developer Information
Name: Shreya Dilip Chougule  
Course: B.Tech (CSE - IoT)  
Skills: Full Stack Development, Java, IoT, Cyber Security  
GitHub: https://github.com/your-username  

---

## 📜 License
This project is developed for educational purposes only.
