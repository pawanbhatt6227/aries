user registration:
client-
sends request (in json form)
{
name: "pawan bhatt",
email: "pawan@gmail.com",
password: "hello123"
}

so first we validate the json request from the client using pydantic class . if the request format is valid then only it goes further otherwise stops here only...

Pydantic validates the request or response->

In SQLAlchemy, scalar_one_or_none() returns a single ORM object (or column value) if one row matches, None if zero rows match, and raises MultipleResultsFound if more than one row matches.
To retrieve multiple objects (similar to a Django QuerySet list), use result.scalars().all()

Step What happens
User(...) Creates a Python SQLAlchemy object. ID is not assigned yet.
db.add(user) Adds the object to the database session.
db.commit() SQLAlchemy sends an INSERT query to the database.
Database Automatically generates the integer ID.
db.refresh(user) Retrieves the generated ID and other database values into the Python object.

- In SQLite, an INTEGER PRIMARY KEY automatically uses SQLite's row ID mechanism to generate an ID when you don't provide one.

class User(Base):
**tablename** = "users"

from uuid import UUID, uuid4
id: Mapped[UUID] = mapped_column(
primary_key=True,
default=uuid4
) to generate automatic uuid4 default = uuid4
