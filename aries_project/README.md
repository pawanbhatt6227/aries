src/
  assets/        images, fonts
  components/    reusable UI (Button, Navbar, Card)
  pages/         one file per screen (Home.jsx, Login.jsx)
  hooks/         custom hooks (useAuth, useFetch)
  services/      API calls (api.js)
  context/       global state (AuthContext)
  utils/         helper functions
  App.jsx        routes/layout
  main.jsx       entry point


  1. Final actors
Actor	Type	Role
Viewer	Human	Views live telemetry and logs, downloads data. Needs no approval. Can be a guest or a logged-in user without CLI rights.
Operator	Human	Approved user who can request a CLI session and run allowed commands. Has an affiliation field: ARIES or External.
Supervisor	Human (ARIES duty staff)	Approves or declines CLI session requests, especially external ones. Approves new Operators and can force-end any session. This is the person who says "no, ARIES is using it."
Administrator	Human	Manages user accounts, roles, system settings and audit logs. Initially this can be the same person as the Supervisor.
Telescope Control System	External system	Receives validated commands and returns telemetry.



Steps that i am following to make this project:-
1. Define the initial routes there in AppRoutes.jsx
No, frontend and backend routes do not need to be the same. In modern web development, they serve completely different purposes and are usually separated.
ARIES WEBSITE
│
├── /login
│
├── /register
│
├── /forgot-password
│
├── /dashboard
│
├── /supervisor
│   ├── /dashboard
│   ├── /users
│   ├── /manage-users
│   └── /cli
│
├── /observer
│   ├── /dashboard
│   └── /cli
│
└── /viewer
    ├── /dashboard
    └── /telemetry


2. Next step is to build the authentication functionality
6. In which order should we develop everything?
I recommend dividing today's work into smaller milestones.
Phase	Task	Objective
1	React project setup	Install dependencies and create folders- done
2	Routing	Configure all authentication routes- done
3	Auth Layout	Create common authentication design
4	Login page	Build login interface
5	Registration page	Build registration interface
6	AuthContext	Manage authentication state
7	ProtectedRoute	Restrict unauthenticated users
8	RoleBasedRoute	Restrict access based on roles
9	Dashboard layouts	Separate admin, supervisor and viewer interfaces
10	API integration	Connect React with FastAPI



Things we should NOT implement immediately
Let's keep these for later:
- Forgot password functionality.
- Email verification.
- Refresh token handling.
- Advanced session management.
- User management interface.
- CLI interface.
- Live telemetry.
These are important, but our first objective is to establish a clean authentication frontend.


3. Registration, Login frontend api route, AuthLayout and form is now complete.

4. Connecting the frontend with the backend now...  
I want us to build this properly, following a production-style architecture.

We will divide the work into five parts:
1. API services – communication between React and FastAPI.
2. AuthContext – globally managing the logged-in user's information.
3. Authentication persistence – maintaining login across page refreshes.
4. Protected routes – restricting access to authenticated users.
5. Role-based redirection – sending Admin, Supervisor and Viewer to their respective dashboards.

                REACT FRONTEND
                      |
                      |
              Login / Register
                      |
                      |
                 AuthContext
                      |
                      |
                 authService
                      |
                      |
                HTTP REQUEST
                      |
                      |
               FASTAPI BACKEND
                      |
               ┌──────┴──────┐
               |             |
          Authentication  Validation
               |             |
               └──────┬──────┘
                      |
                 DATABASE
                      |
                Verify User
                      |
                      |
               Return Response
                      |
                      |
                AUTHCONTEXT
                      |
                Store User Data
                      |
                      |
              Check User Role
                      |
             ┌────────┼─────────┐
             |        |         |
           ADMIN  SUPERVISOR  VIEWER
             |        |         |
          Dashboard Dashboard Dashboard


Concept	Responsibility
Services	Communicate with backend APIs
Context	Maintain authentication state globally
Local storage / Cookies	Help maintain authentication across page refreshes



DashboardLayout
       |
       |
  ┌────┴─────┐
  |          |
Sidebar    Main Content
  |          |
  |       Dashboard
  |
  ├── Telemetry
  ├── Observations
  ├── Historical Data
  └── CLI Access