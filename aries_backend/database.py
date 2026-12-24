from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL= 'sqlite:///./auth.db'


# check_same_thread=False does not enable multiprocessing or automatically handle multiple requests.
# It allows SQLite connections to be used across different threads.
engine= create_engine(DATABASE_URL, connect_args= {'check_same_thread': False})

# due to the above line the connection is established

# now to create the session- 
# Think of SessionLocal as a machine that produces database sessions.
SessionLocal= sessionmaker(bind= engine)     #session 
# now whenever we need to establish a connection or talk to the db that time we need this sessionLocal object but we always
# cant call the sessionLocal for this thing.so we create the dependency function for esatblishing the connection...
# So we need to call this fn  to inject the dependency whenever needed. The function is our own session


# now whenever we need the session we call this function and the dependency is ready
# this is dependency function for the session
def get_db():
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

# whenever you make the class in python and want to connect it to the db table then extend it with the DeclarativeBase
class Base(DeclarativeBase):
    pass













'''
1. Safe parameter binding (NEVER use f-strings)

Always use :parameter_name placeholders in the SQL string and pass a dictionary as the second argument to db.execute(...) to prevent SQL injection:

python
from sqlalchemy import text
# GOOD — safely parameterized
result = db.execute(
    text("SELECT id, full_name, email, role FROM users WHERE email = :email"),
    {"email": login_data.email},
)
# BAD — vulnerable to SQL injection!
# db.execute(text(f"SELECT * FROM users WHERE email = '{login_data.email}'"))
2. How to read SELECT results

Unlike select(User) (which returns User ORM objects), text(...) returns raw database rows. Choose how you want to unpack them:

result.mappings().first() (recommended — dict-like):
python
user = db.execute(
    text("SELECT id, email, role FROM users WHERE id = :id"),
    {"id": 1},
).mappings().first()
if user:
    print(user["id"], user["email"])
result.mappings().all() (list of dict-like rows):
python
users = db.execute(text("SELECT id, email FROM users")).mappings().all()
# [{"id": 1, "email": "..."}, {"id": 2, "email": "..."}]
result.scalar_one_or_none() (single value, like a count or one column):
python
total = db.execute(text("SELECT COUNT(*) FROM users")).scalar_one_or_none()
3. INSERT, UPDATE, DELETE (must commit)

For any write query, call db.commit() afterwards so the change is saved:

python
db.execute(
    text("UPDATE users SET role = :role WHERE id = :id"),
    {"role": "supervisor", "id": 1},
)
db.commit()
When to use text(...) vs select(User)
Use select(User) for normal CRUD and auth (register, login, get_current_user)—you get User model objects, automatic UserRole enum conversion, and cleaner code.
Use db.execute(text(...)) when you need complex joins/reporting queries, database-specific SQL features, or raw administrative SQL.
'''