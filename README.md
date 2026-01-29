# TaskFlow - Advanced Task Management Application

A comprehensive, scalable, and personalized task management web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

![TaskFlow](https://via.placeholder.com/800x400?text=TaskFlow+Dashboard)

## ✨ Features

### 🎯 Multi-Horizon Planning
- **Daily Tasks**: Manage your day-to-day activities
- **Monthly Goals**: Track objectives on a monthly basis
- **Yearly Objectives**: Set and monitor long-term goals
- **Custom Cycles**: Create personalized planning frameworks (52-week challenges, 365-day plans, etc.)

### 📋 Advanced Task Management
- Priority levels (Urgent, High, Medium, Low)
- Categories and tags for organization
- Recurring tasks with customizable schedules
- Due dates and reminders
- Status tracking (Pending, In Progress, Completed, Archived)

### 📊 Analytics & Insights
- Productivity score calculation
- Task completion trends
- Priority and status distribution charts
- Category-based analysis

### 📅 Calendar View
- Monthly calendar with task visualization
- Click-to-add tasks on specific dates
- Color-coded by priority and status

### 🔐 Secure Authentication
- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Complete user data isolation

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd c:\projects\TODO
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Configure environment variables**
   
   Edit `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/taskflow
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

4. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

5. **Start MongoDB**
   
   Make sure MongoDB is running locally or update `MONGODB_URI` with your Atlas connection string.

6. **Run the application**

   Terminal 1 - Backend:
   ```bash
   cd server
   npm run dev
   ```

   Terminal 2 - Frontend:
   ```bash
   cd client
   npm run dev
   ```

7. **Open your browser**
   
   Navigate to `http://localhost:5173`

## 📁 Project Structure

```
TODO/
├── server/                    # Backend API
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── controllers/          # Route handlers
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── cycleController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT verification
│   │   └── errorHandler.js
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── PlanningCycle.js
│   ├── routes/               # API routes
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── cycles.js
│   │   └── analytics.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/       # Modal, Loader
│   │   │   ├── layout/       # Sidebar, MainLayout
│   │   │   └── tasks/        # TaskCard, TaskForm, TaskFilters
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── TaskContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── Calendar.jsx
│   │   │   ├── Planning.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js        # Axios configuration
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css         # Design system
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/preferences` | Update preferences |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| GET | `/api/tasks/today` | Get today's tasks |
| GET | `/api/tasks/calendar/:year/:month` | Get tasks by month |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/status` | Update status |

### Planning Cycles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cycles` | Get all cycles |
| GET | `/api/cycles/templates` | Get preset templates |
| POST | `/api/cycles` | Create cycle |
| PUT | `/api/cycles/:id` | Update cycle |
| DELETE | `/api/cycles/:id` | Delete cycle |
| PATCH | `/api/cycles/:id/progress` | Update progress |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | Get productivity summary |
| GET | `/api/analytics/trends` | Get completion trends |
| GET | `/api/analytics/score` | Get productivity score |

## 🎨 Design Features

- **Dark Mode**: Modern dark theme by default
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Gradient Accents**: Beautiful purple-blue gradient highlights
- **Smooth Animations**: Subtle transitions and hover effects
- **Interactive Charts**: Recharts for data visualization

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js 18, Vite |
| Styling | Vanilla CSS (custom design system) |
| State | React Context API |
| Routing | React Router v6 |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| HTTP Client | Axios |

## 📝 License

This project is created for educational purposes.

---

Built with ❤️ using the MERN Stack
