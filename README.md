# AlgoPilot — Full-Stack DSA Preparation & AI Technical Interview Platform

## Project preview

Browse 2,360 coding problems by topic and difficulty. Open a problem to read the constraints, work through examples and edit a solution.

**Two Sum** · Arrays · Easy

Given `[2, 7, 11, 15]` and a target of `9`, return `[0, 1]` because the first two numbers add up to 9.

**[Open the AlgoPilot live demo](https://algopilot-app-rahul.onrender.com/)** · Choose **Guest** to explore the DSA problem library. The free server may take a minute to start. Code execution and AI interviews are disabled in this demo.

An original, high-performance web platform engineered to help software engineers master Data Structures & Algorithms sequentially and pass demanding technical interviews with AI-guided mock rounds.

---

## 🚀 Key Features

1. **Original Design System (Dark/Light Mode)**:
   - Deep grey background (`#1a1a1a` / `#262626`) with subtle borders (`#383838`).
   - Warm amber/orange accent (`#FFA116`) for primary actions and active states.
   - Distinct difficulty hierarchy: **Easy** (`#10b981`), **Medium** (`#f59e0b`), **Hard** (`#ef4444`).
   - Clean sans-serif UI typography (**Inter**) and monospace code editor (**JetBrains Mono**).
   - Instant light/dark theme toggle persisted in `localStorage`.

2. **Strict Sequential Question-by-Question Unlock**:
   - 21 core DSA topics from Arrays, Strings, and Linked Lists to Dynamic Programming and Graphs.
   - Enforced on both Frontend and Backend (backend validates `UserRoadmap` and returns `403 Forbidden` if a locked question is directly requested).
   - Only achieving an **Accepted** code submission against all unit test cases marks a question solved and unlocks the next question.

3. **In-Browser Coding Practice Interface**:
   - Split-pane layout with Description, Examples, Constraints, Hints, Solution Editorial, and Submission History tabs.
   - Monaco code editor supporting **JavaScript (Node.js)**, **Python3**, **Java**, and **C++ (GCC 17)**.
   - Collapsible testcase runner drawer with **Run Code** (sample test execution) and **Submit Code** (hidden test case evaluation).
   - Immediate unlock celebration banner with direct **"Next Question ➔"** action.

4. **Problem Bank & Filters**:
   - Searchable, filterable problems table by difficulty, topic, and status (Solved, Todo).
   - Acceptance rates, serial numbers, and pagination.

5. **Company-Specific Prep & AI Mock Interviews**:
   - Company prep tracks for Google, Amazon, Microsoft, Meta, Apple, Uber, Netflix, Adobe, Flipkart, and TCS.
   - Live AI-powered conversational technical interviews with real-time feedback, follow-up questions, and time limits.
   - Comprehensive performance evaluation reports with scoring rubrics and PDF download.

6. **Relational MySQL Database Architecture**:
   - Fully migrated from MongoDB/Mongoose to MySQL with Sequelize ORM.
   - SQL schema importable via MySQL Workbench (`database_schema.sql`).

7. **Admin Control Panel**:
   - Manage questions, topics, test cases, and users with role-based JWT authentication (`admin` role).

---

## 🛠️ Tech Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Monaco Editor (`@monaco-editor/react`), Recharts, React Circular Progressbar, Lucide/Bootstrap React Icons.
* **Backend**: Node.js, Express, Sequelize ORM, mysql2, JWT, bcryptjs, Firebase Google OAuth.
* **Database**: MySQL 8.0+ (Port 3306, database `jobprepai`).

---

## 🏃 Running the Application

Copy each .env.example to .env in its own folder and fill in your local settings. Use a unique JWT secret. Admin seeding is optional and requires both ADMIN_EMAIL and ADMIN_PASSWORD.

### 1. MySQL Setup
Ensure your MySQL server is running on `localhost:3306`.
```bash
# In MySQL Workbench or MySQL CLI:
CREATE DATABASE jobprepai;
# You can optionally import database_schema.sql from the server folder.
```

### 2. Backend Setup
```bash
cd Algopilot/server
npm install
node index.js
# Runs on http://localhost:8000
```

### 3. Frontend Setup
```bash
cd Algopilot/client
npm install
npm run dev
# Runs on http://localhost:5173
```
