# Service Desk System (Fullstack)

A complete Service Desk / Ticketing System built as a fullstack application using React, Node.js, Express, and PostgreSQL.

This project simulates a real-world customer support platform where users can create tickets, agents manage them, and administrators control the system.

---

## Features

### Authentication and Authorization

* Secure user registration and login using JWT
* Role-based access control (User, Agent, Admin)

### Ticket Management

* Create, update, and delete tickets
* Assign tickets to agents
* Track ticket status (Open, In Progress, Closed)

### Collaboration

* Add comments to tickets
* Maintain conversation history for each ticket

### Dashboard

* View system statistics
* Monitor ticket activity and performance

### Frontend Experience

* Responsive user interface
* Clean and intuitive design
* Role-based interface rendering

---

## Tech Stack

### Frontend

* React.js
* Tailwind CSS
* Axios

### Backend

* Node.js
* Express.js
* PostgreSQL

### Additional Tools

* JWT (Authentication)
* Bcrypt (Password hashing)
* dotenv (Environment configuration)
* Morgan (Logging)

---

## Project Structure

```id="proj_clean"
root/
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── db/
│   └── package.json
│
└── README.md
```

---

## Getting Started

### 1. Clone the repository

```bash id="clone_clean"
git clone https://github.com/your-username/service-desk-system.git
cd service-desk-system
```

---

### 2. Setup Backend

```bash id="backend_clean"
cd backend
npm install
```

Create a `.env` file:

```id="env_clean"
PORT=5000
DATABASE_URL=your_postgres_url
JWT_SECRET=your_secret
```

Start the backend server:

```bash id="run_clean"
npm run dev
```

---

### 3. Setup Frontend

```bash id="frontend_clean"
cd ../frontend
npm install
npm start
```

The frontend will run on:

```
http://localhost:3000
```

---

## API Base URL

```
http://localhost:5000/api
```

---

## Roles and Permissions

| Role  | Capabilities             |
| ----- | ------------------------ |
| User  | Create and track tickets |
| Agent | Manage assigned tickets  |
| Admin | Full system control      |

---

## Testing

```bash id="test_clean"
cd backend
npm test
```

---

## Deployment

* Frontend: Vercel or Netlify
* Backend: Render or Railway
* Database: PostgreSQL (e.g., Supabase or Neon)

---

## Future Improvements

* Real-time updates using WebSockets
* Email notifications
* File attachments
* Advanced analytics dashboard

---

## Author

Mostafa Wael Mohamed
Fullstack Software Engineer

---

## License

This project is open-source and available under the MIT License.
