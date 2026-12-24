AUTHENTICATION :-

installation
folder structure
db
sql vs orm
fastapi communication with db
establishing the connection with the db
db sessions
dependency injections
registered api
login api
access token
how access token is given to client in response
protected route
what happens when client tries to access protected route in fastapi where token is send and how authorization is done
Refresh token
rotate refresh token
rbac- permissions
hashing password
verifying the token

1. Authentication:-
   checks the identity and whether valid or invalid user.
   Done using login-> enter email and password and then the validation is done

2. Authorization:-
   permission i.e. what can you do what roles are guaranteed which operations
   Normal user
   admin user
   hr user

Eg- user a can upload delete a video and user b can just view or like the video

3. Why token?
   http - hyper text transfer protocol
   set of rules
   http fires the request and gets the response -> http doesnt contain any information of the user
   Req1
   http login
   Login request( username, password)-> server -> verify -> identity check-> authenticated-> success

Req2
http request got profile data
Now this request also goes to the server but as we know that the server doesnt save the user info through the request so
how to identify the user
http-stateless means no memory for the previous request so every request is like new request for the server so cant identif
Token solves this problem-
client req(profile data)- server- identity check(unauthenticated)- failed ( w/o token)
client(browser app, mobile app)- http request 1 login(email+ password)

server generates the token after 1st verification and sends it to client -> saves in local storage, cookies
then http req2-> token also goes with the request to verify. Token is present in the header
server takes out the token from header and verifies-> checks the permissions-> returns the response according to the role

Router Receives HTTP request and validates input
Service Contains business logic and rules
Repository Handles database queries and persistence
Database PostgreSQL / MySQL

Step Task Status
1 Create API configuration To implement
2 Create authService.js To implement
3 Create AuthContext To implement
4 Connect AuthProvider To implement
5 Connect Registration API To implement
6 Connect Login API To implement
7 Implement token persistence and refresh Pending
8 Implement ProtectedRoute Pending
9 Implement RoleBasedRoute Pending
10 Build separate dashboards Pending
