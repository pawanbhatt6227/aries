from sqlalchemy import String, DateTime, Enum as SAEnum, Boolean
from database import Base
from sqlalchemy.orm import Mapped, mapped_column 
from datetime import datetime, timezone
import enum

class UserRole(str, enum.Enum):
    SUPERVISOR = "supervisor"
    OBSERVER = "observer"
    VIEWER = "viewer"

ROLE_HIERARCHY = {
    UserRole.VIEWER: 1,
    UserRole.OBSERVER: 2,
    UserRole.SUPERVISOR: 3,
}

# Mapped- in python level and mapped_column in db level
class User(Base): 
    __tablename__= 'users'
    id: Mapped[int]= mapped_column(primary_key= True, index= True)
    full_name: Mapped[str]= mapped_column(String(200), nullable= False)
    email: Mapped[str]= mapped_column(String(225), unique= True, index= True, nullable= False)
    hash_password: Mapped[str]= mapped_column(String(500), nullable= False)
    created_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    nullable=False,
    default=lambda: datetime.now(timezone.utc))

    updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    nullable=False,
    default=lambda: datetime.now(timezone.utc),
    onupdate=lambda: datetime.now(timezone.utc)
    )
       
    role: Mapped[UserRole] = mapped_column(SAEnum( UserRole, name="user_role", values_callable=lambda enum_cls: [e.value for e in enum_cls]), 
                            nullable=False, default=UserRole.VIEWER)
    is_active: Mapped[bool] = mapped_column("is_active", Boolean, nullable=False, default=True)

# for sqlalchemy's own enum column type- we use SAEnum





# How it behaves in code vs. the database
"""
In Python / ORM queries, always use the model field name:
python
user = User(name="Alice", password="...")
print(user.user_id, user.name)
stmt = select(User).where(User.name == "Alice")
In the database (SQL / Alembic migrations), the columns are created and queried as:
sql
SELECT users.id, users.full_name, users.hash_password
FROM users
WHERE users.full_name = 'Alice'
"""


"""
from_attributes=True tells Pydantic how to read user.id, user.email, etc. directly from the SQLAlchemy object.
response_model=UserOut ensures hash_password is never sent back in the JSON response.
"""

"""
extra="forbid"
Rejects any unknown fields in the request payload that are not defined in your Pydantic model.
"""


"""

Code Breakdown

• role: Mapped[UserRole]: Provides Python type-hinting so your IDE and static type checkers know that accessing user.role returns a UserRole enum member.
• mapped_column(...): Configures the actual database column definition in SQLAlchemy 2.0.
• SAEnum(UserRole, name="user_role"): Maps your Python UserRole enum class to a database enum type named "user_role". Setting an explicit name is required by databases like PostgreSQL to create the custom type cleanly during migrations (e.g., with Alembic).
• nullable=False: Enforces a NOT NULL constraint at the database level so every row must have a role.
• default=UserRole.USER: Automatically sets the value to UserRole.USER on the Python/ORM side when you create a new record without specifying a role.

Where the Enum Is Stored in the Database

Where and how the enum lives in your database depends entirely on which database engine you use:

Database	 How SAEnum Is Stored
PostgreSQL   Creates a dedicated, reusable custom data type (CREATE TYPE user_role AS ENUM (...)) inside your database schema's Types section. The table's role column references this custom type, and the database strictly rejects invalid values.

"""