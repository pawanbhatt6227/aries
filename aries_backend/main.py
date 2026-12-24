from database import Base, engine
from models import User
from fastapi import FastAPI
from router import auth
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from limiter import limiter
from fastapi.middleware.cors import CORSMiddleware

# to create the main FastAPI object - it is the entry point that runs on the server
app= FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# to create non existing tables on db
Base.metadata.create_all(bind= engine)

# to include different routes on the main files using the different routes 
app.include_router(auth.router, prefix= "/auth", tags= ["Authentication"])


app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# we can declare the apis here too using app.get, etccc....