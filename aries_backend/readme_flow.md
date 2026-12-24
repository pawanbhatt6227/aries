8. Complete flow of your code execution
   Now let's connect everything.

This is the most important part because you should understand how all these files communicate with each other.
Part A: Application starts
Your execution begins in:

main.jsx
ReactDOM.createRoot(
document.getElementById("root")
).render(
<React.StrictMode>
<App />
</React.StrictMode>
);

React renders your App component.

↓

App.jsx
function App() {
return <AppRoutes />;
}

↓

AppRoutes.jsx
<BrowserRouter>
<AuthProvider>
<Routes>
...
</Routes>
</AuthProvider>
</BrowserRouter>

Here:

- BrowserRouter manages navigation.
- AuthProvider manages authentication state.
- Routes manage page rendering.
  ↓

AuthContext.jsx

React executes your useEffect().

It calls:
refreshToken()

↓

authService.js
export const refreshToken = () => {
return apiRequest("/auth/refresh", {
method: "POST",
});
};

↓

api.js

The API request is sent to FastAPI.
POST http://127.0.0.1:8000/auth/refresh

↓

FastAPI

Your /refresh endpoint:

1. Reads the refresh cookie.
2. Decodes the JWT.
3. Checks its type.
4. Extracts the user ID.
5. Fetches the user from the database.
6. Checks whether the account is active.
7. Generates a new access token.
8. Generates a new refresh token.
9. Sets the refresh cookie.
10. Returns the token and user information.
    ↓

AuthContext
setAccessToken(tokenResponse.access_token);

setUser(tokenResponse.user);

Now React knows whether the user is authenticated.

Finally:
setLoading(false);

The application can render its protected pages.
Part B: User registration flow
USER
|
v
Register.jsx
|
v
Validate form
|
v
useAuth().register()
|
v
AuthContext.jsx
|
v
authService.js
|
v
api.js
|
v
POST /auth/register
|
v
FastAPI
|
v
Pydantic validation
|
v
Check existing email
|
v
Hash password
|
v
Assign default role
|
v
SQLAlchemy
|
v
Database (auth.db)
|
v
Return success response
|
v
Register.jsx
|
v
Navigate to /login

Notice that registration doesn't automatically authenticate the user in your current frontend implementation.

That's fine. The user registers and then logs in.
Part C: User login flow
USER
|
v
Login.jsx
|
v
Enter email and password
|
v
handleSubmit()
|
v
Validate form
|
v
useAuth().login()
|
v
AuthContext.jsx
|
v
authService.js
|
v
api.js
|
v
POST /auth/login
|
v
FastAPI
|
v
Normalize email
|
v
SQLAlchemy query
|
v
Find user in database
|
v
Verify password
|
v
Check is_active
|
v
Generate access token
|
v
Generate refresh token
|
v
Set HttpOnly cookie
|
v
Return user information
|
v
AuthContext.jsx
|
v
setAccessToken()
|
v
setUser()
|
v
Login.jsx receives user
|
v
Check user.role
|
├───────────────┐
| |
v v
observer supervisor
| |
v v
Observer Supervisor
Dashboard Dashboard

       viewer
          |
          v
       Viewer
      Dashboard

Part D: What happens when someone accesses a protected dashboard?
Suppose an observer directly enters:
http://localhost:5173/supervisor/dashboard

The execution is:
URL REQUEST
|
v
AppRoutes.jsx
|
v
ProtectedRoute.jsx
|
v
useAuth()
|
v
Get user and loading
|
v
Is loading true?
|
├── YES → Show Loading
|
└── NO
|
v
Is user logged in?
|
├── NO → /login
|
└── YES
|
v
Check allowedRoles
|
v
Is observer a supervisor?
|
├── NO
| |
| v
| /unauthorized
|
└── YES
|
v
Dashboard

In this example, the observer gets redirected to /unauthorized.
