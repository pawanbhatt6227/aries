from datetime import datetime, timedelta, timezone
from sqlalchemy import select
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from models import ROLE_HIERARCHY, UserRole
from database import get_db
from models import User
import os

SECRET_KEY ="this is the required secret key that needs to be updated"

if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY is not configured")


ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS= 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(plain_password: str) -> str:
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# Precomputed once at startup for constant-time missing-user check
DUMMY_HASH = hash_password("DummyPassword123!")


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def create_access_token(payload: dict) -> str:
    now = datetime.now(timezone.utc)
    payload.update({
        "exp": now + (timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)),
        "iat": now,
        "type": "access"
    })
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_refresh_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "exp": now + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
        "iat": now,
        "type": "refresh",
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)



def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        if payload.get("type") != "access":
            raise credentials_exception

        user_id = payload.get("sub")

        if not user_id:
            raise credentials_exception

    except InvalidTokenError:
        raise credentials_exception
    
    try:
        user_id = int(user_id)
    except ValueError:
        raise credentials_exception

    user = db.get(User, user_id)

    if user is None:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )

    return user




def require_min_role(min_role: UserRole):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if ROLE_HIERARCHY[current_user.role] < ROLE_HIERARCHY[min_role]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user
    return role_checker




# Yes. When jwt.decode(...) fails because the token is invalid, PyJWT raises an exception—specifically a subclass of jwt.exceptions.InvalidTokenError.
# Swagger UI's "Authorize" button: When you click Authorize in /docs and type in a username and password, the browser sends a POST request to that exact tokenUrl (/auth/login) to obtain an access_token.




"""

How They Work Together

• Access Token (Short-lived: ~5–15 minutes): Sent with every API request to prove who the user is. Because it expires quickly, if an attacker steals it, they only have a tiny window of access before it becomes useless.
• Refresh Token (Long-lived: ~7–30 days): Stored securely and used only to request a new access token when the current one expires. This keeps users logged in for weeks without forcing them to re-enter their password every 15 minutes.

Key Implementation Best Practices

• Storage: Keep the refresh token in an HttpOnly, Secure, SameSite=Strict cookie so JavaScript (and XSS attacks) cannot read it. Keep the access token in memory (e.g., a state variable) rather than localStorage.
• Refresh Token Rotation: Whenever a refresh token is used to get a new access token, invalidate the old refresh token and issue a brand-new one. If an old, already-used refresh token is ever sent again, your server knows a token was stolen and can immediately revoke the entire session.
• Revocation: Since refresh tokens are checked against your database or cache (like Redis) during renewal, you can instantly log a user out remotely by deleting or flagging their refresh token—something you can't easily do with stateless JWT access tokens.
"""

"""
No, the refresh token should NOT have a role field.

Here is why:

A refresh token is never used on normal API endpoints—its only job is to ask /refresh for a new access_token, so it only needs "sub" (who the user is) and "type": "refresh".
Roles can change during those 7 days: If a user is promoted or demoted, /refresh loads db_user = db.get(User, user_id) from the database and puts their latest db_user.role into the newly issued access_token. Putting an old role inside a 7-day refresh token would just be stale da
"""

"""
This is called refresh-token rotation, but there is an important distinction.

Your refresh tokens are stateless JWTs. The backend doesn't store their identifiers or maintain a session record.

Consequently:
1. A user receives refresh token A.
2. The user refreshes and receives token B.
3. Token A is still cryptographically valid.
4. Someone possessing token A can potentially use it until its original expiration.
Therefore, your current implementation issues a replacement but doesn't revoke the old token.

For a production authentication system, I recommend implementing server-side refresh-token tracking.

You don't need Redis immediately. A database-backed session table is sufficient for your current project.

It should store information such as:
- User ID
- Refresh-token identifier (jti)
- Expiration
- Revocation status
- Session creation time
On refresh:
- Verify the JWT.
- Check that its jti exists and is active.
- Revoke the old session/token.
- Issue a new refresh token and store its identifier.
On logout:
- Revoke the current session.
- Delete the cookie.
This is an important improvement because your project will eventually control access to telescope operations.
"""