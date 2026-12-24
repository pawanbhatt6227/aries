<!-- database -->

Data is stored here -> structurally and remove redundancy, easy access and relation of same user in different places organised
Eg- search, filter, update is easy
no duplicacy

2 types of dbs:- sql based(relational db) and nosql dbs(document form )
sqlite used here for now - inbuilt and no extra config

<!-- sql, orm -->

    STRUCTURED QUERY LANGUAGE- understood by the db such as insert update create delete search etc.
    ORM => acts like a translator so orm -> Object relational mapping
    ORM- give me in the form of object in your lang(python), the entry and i will translate or map it to the sql. the converted sql query is understood by the db and the db inserts that entry into the respective table

    python -> object -> orm-> sql query ->database   the reverse order can also be used to fetch data from db to python object

<!-- sqlAlchemy -->

    python library to control and handle the db.
    establishes the connection
    handles the orm- orm support

    install sqlalchemy to use it in our project

<!-- Fastapi- database connect -->

<!-- db connection -->

    fastapi--------------> connection

<!-- db session -->

In FastAPI (typically using SQLAlchemy or SQLModel), one database session is a single, temporary "unit of work" or conversation between your application and the database, scoped to one HTTP request.
Instead of keeping one giant connection open for your entire app—which would mix up user data and cause concurrency crashes—FastAPI creates a fresh, isolated session every time an endpoint is called and destroys it as soon as the response is sent

    user read

fastapi

<!-- create user model -->
<!-- how table automatically created in the db ? -->

<!-- Now we have created our model which is User in python and users in db -->
<!-- Hashing the password -->

We dont store the password in plain text instead first we hash them and then store so that noone gets access of id.
Hashing is a one way process - you can hash the password using the algo but you cant get password from hash. Very hard...
admin123---------------> #daiifnkjfdnkljbdfkjlb@#
Password making

Encryption -> two way process so we can encrypt and decrypt both from plain to en text and vice versa
token making

Algorithm for hashing::- Bcrypt algorithm
hash value for 2 same password must be different thisi the real case.
But SHA256 keeps the hash value same not changing the hash for 2 differnt passwords
BCrypt algorithm is preffered more due to random generation

salt-> hashes plain password+ salt
Eg:- hello123+ random salt
combination makes the hash value which will be random due to random salt

Verify function:-
on login -> plain password from client is sent to the server
Server brings the hashed password from the db
from hashed value finds the salt
then the password+salt == hashed_value? true so accept or false reject

passlib[Bcrypt] is used for the password,etc.
