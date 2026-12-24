import logging
import jwt
from jwt.exceptions import InvalidTokenError
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from sqlalchemy.orm import Session
from database import get_db
from limiter import limiter
from models import User, UserRole
from schemas import TokenResponse, UserLogin, UserResponse, UserCreate
from security import (
    ALGORITHM,
    DUMMY_HASH,
    SECRET_KEY,
    create_access_token,
    create_refresh_token,
    verify_password,
    hash_password
)
from security import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
@limiter.limit("5/minute")
def login(
    request: Request,
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
):

    email = login_data.email.strip().lower()

    try:
        db_user = db.execute(
            select(User).where(User.email == email)
        ).scalar_one_or_none()

    except SQLAlchemyError:

        logger.exception("Database error during login")

        raise HTTPException(
            status_code=500,
            detail="Could not process login"
        )

    password_hash = (
        db_user.hash_password if db_user else DUMMY_HASH
    )

    password_ok = verify_password(
        login_data.password,
        password_hash
    )

    if not db_user or not password_ok:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not db_user.is_active:

        raise HTTPException(
            status_code=403,
            detail="Account is disabled"
        )

    # Generate access token
    access_token = create_access_token(
        payload={
            "sub": str(db_user.id),
            "role": db_user.role.value
        }
    )

    # Generate refresh token
    refresh_token = create_refresh_token(db_user.id)

    # Store refresh token in HttpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,  # True in production with HTTPS
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
        path="/auth"
    )

    response.headers["Cache-Control"] = "no-store"

    return TokenResponse(
        message="Login successful",
        access_token=access_token,
        token_type="bearer",
        user={
            "id": str(db_user.id),
            "full_name": db_user.full_name,
            "email": db_user.email,
            "role": db_user.role.value,
            "created_at": db_user.created_at
        }
    )

@router.post(
    "/refresh",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK
)
@limiter.limit("10/minute")
def refresh_access_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    # Helper: Clear invalid refresh cookie and raise exception
    def invalid_refresh():

        response.delete_cookie(
            key="refresh_token",
            path="/auth",
            httponly=True,
            secure=False,  # True in production with HTTPS
            samesite="lax"
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please login again."
        )


    # 1. Read refresh token from HttpOnly cookie
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:

        invalid_refresh()


    # 2. Decode and validate refresh token
    try:

        decoded = jwt.decode(
            refresh_token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        # Ensure token is actually a refresh token
        if decoded.get("type") != "refresh":

            invalid_refresh()


        # Extract user ID
        user_id = decoded.get("sub")

        if not user_id:

            invalid_refresh()


        user_id = int(user_id)


    except (
        InvalidTokenError,
        ValueError,
        TypeError
    ):

        invalid_refresh()


    # 3. Fetch user from database
    try:

        db_user = db.get(User, user_id)

    except SQLAlchemyError:

        logger.exception(
            "Database error during token refresh"
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not refresh session"
        )


    # 4. Check whether user exists
    if not db_user:

        invalid_refresh()


    # 5. Check whether account is active
    if not db_user.is_active:

        response.delete_cookie(
            key="refresh_token",
            path="/auth",
            httponly=True,
            secure=False,
            samesite="lax"
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )


    # 6. Generate new access token
    new_access = create_access_token(
        payload={
            "sub": str(db_user.id),
            "role": db_user.role.value
        }
    )


    # 7. Generate new refresh token
    new_refresh = create_refresh_token(db_user.id)


    # 8. Replace old refresh cookie
    response.set_cookie(
        key="refresh_token",
        value=new_refresh,
        httponly=True,
        secure=False,  # True in production with HTTPS
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
        path="/auth"
    )


    # 9. Prevent caching of authentication response
    response.headers["Cache-Control"] = "no-store"


    # 10. Return updated authentication information
    return TokenResponse(
        message="Token refreshed",
        access_token=new_access,
        token_type="bearer",
        user={
            "id": str(db_user.id),
            "full_name": db_user.full_name,
            "email": db_user.email,
            "role": db_user.role.value,
            "created_at": db_user.created_at
        }
    )
# Because you declared:
# response_model=UserResponse
# FastAPI converts the SQLAlchemy object into the UserResponse schema and then into JSON

# if you dont return anything it will get converted to null

# - db.commit() saves changes in the database.
# 
# - return user sends data back to the client.
# - response_model=UserResponse controls the structure of that returned data.


@router.get("/profile", response_model=UserResponse)
def profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": str(current_user.id),
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role.value ,
        "created_at": current_user.created_at
    }



@router.post("/logout")
def logout(response: Response):

    response.delete_cookie(
        key="refresh_token",
        path="/auth",
        httponly=True,
        secure=False,
        samesite="lax"
    )
    return {
        "message": "Logged out successfully"
    }


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
@limiter.limit("3/hour")
def register_user(
    request: Request,
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    # 1. Normalize email
    email = user_data.email.strip().lower()

    # 2. Check whether email already exists
    try:

        existing_user = db.execute(
            select(User).where(User.email == email)
        ).scalar_one_or_none()

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists"
            )

        # 3. Hash password
        hashed_password = hash_password(
            user_data.password
        )

        # 4. Create user
        new_user = User(
            full_name=user_data.full_name.strip(),
            email=email,
            hash_password=hashed_password,

            # Public registration cannot assign privileged roles
            role=UserRole.VIEWER,

            is_active=True
        )

        # 5. Add user to database
        db.add(new_user)

        # 6. Commit transaction
        db.commit()

        # 7. Retrieve generated database values
        db.refresh(new_user)

        logger.info(
            "New user registered successfully: user_id=%s",
            new_user.id
        )

        # 8. Return safe user information
        return new_user

    except HTTPException:
        raise

    except IntegrityError:

        db.rollback()

        logger.warning(
            "Registration integrity constraint violation"
        )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to register with these details"
        )

    except SQLAlchemyError:

        db.rollback()

        logger.exception(
            "Database error during registration"
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not process registration"
        )

"""
so after every  15 minutes both refresh and access token are refreshed?

Yes—in that code, both are refreshed. That pattern is called sliding refresh token rotation:


  
Every ~15 minutes (when the user is active and access_token expires), calling /refresh gives:
  
  

  
A fresh access_token (15 more minutes)

  
A fresh refresh_token (7 more days from today)

  

  
If the user stops using the app for more than 7 days, the refresh_token expires and they have to log in again.
"""


"""
db.execute(select(User)...) already auto-begins a transaction on db. 
Calling with db.begin(): after a SELECT raises InvalidRequestError: A transaction is already begun on this Session.
 Using try / db.commit() / db.rollback() works cleanly with get_db().


 Safe Logging (logger.exception)
Logs the full database traceback on your server while returning a generic "Could not register user" to the client
—never leak internal SQL details to users.
"""


"""
—text() does NOT return a User ORM object.

db.execute(text("SELECT * FROM users ...")) only returns raw, read-only database rows (tuple-like Row or dict-like RowMapping if you use .mappings()). Because SQLAlchemy doesn't treat raw SQL rows as User model instances:

You don't get UserRole enum conversion or user.email model behavior.
You cannot modify the returned row and call db.commit() to update the DB.

(Technically, SQLAlchemy has select(User).from_statement(text("...")) if you ever truly need raw SQL mapped back into tracked User objects—but for 99% of queries, just use select(User) directly.)


select(User).from_statement(text("...")) lets you write raw SQL yourself, while still getting back real, tracked User ORM objects instead of raw rows.

Example (single user)
python
from sqlalchemy import select, text
stmt = select(User).from_statement(
    text("SELECT * FROM users WHERE email = :email")
)
user = db.execute(stmt, {"email": "pawan@example.com"}).scalar_one_or_none()
if user:
    print(type(user))          # <class 'models.User'>
    print(user.role)           # UserRole.VIEWER (converted back to Enum!)
    user.full_name = "Updated"
    db.commit()                # tracked! Updates the DB
Example (multiple users)
python
stmt = select(User).from_statement(
    text("SELECT * FROM users WHERE role = :role ORDER BY created_at DESC")
)
users = db.execute(stmt, {"role": "viewer"}).scalars().all()
3 rules to keep in mind
Your SQL must select users' columns: Use SELECT * (or list all mapped columns of User) so SQLAlchemy can populate the User object.
You can't chain .where() or .order_by() onto it: Put WHERE, ORDER BY, LIMIT, etc. directly inside text("...").
Always use :param placeholders: Pass values via the dictionary in db.execute(stmt, {...}), never f-strings.

"""


"""
Even though your database row stores the text viewer, when SQLAlchemy loads that row into db_user, SAEnum converts it back into a Python UserRole enum object.

Look at the 3 parts on db_user.role:

python
class UserRole(str, enum.Enum):
    VIEWER = "viewer"
db_user.role → <UserRole.VIEWER: 'viewer'> (the Python Enum object)
db_user.role.name → "VIEWER" (the left-side constant name)
db_user.role.value → "viewer" (the plain string on the right side)
"""