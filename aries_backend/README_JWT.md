Inside jwt header:-
type: jwt,
alg: "hs256"

Inside jwt payload:-

1. Registered (standard) claims

Predefined, optional three-letter claims recommended for interoperability:
• iss (Issuer): Who created and issued the token.
• sub (Subject): The entity the token represents, typically a user ID.
• aud (Audience): The intended recipient(s) or API(s).
• exp (Expiration Time): Unix timestamp (in seconds) after which the token is invalid.
• nbf (Not Before): Unix timestamp before which the token must not be accepted.
• iat (Issued At): Unix timestamp when the token was created.
• jti (JWT ID): Unique identifier for the token, often used to prevent replay attacks.

2. Public claims
   Custom claims defined by token producers that should avoid collisions—ideally registered in the IANA JWT Registry or namespaced with a URI.

3. Private claims
   App-specific fields agreed upon between the sender and receiver (for example, name, email, roles, or admin).
   Example

json
{
"sub": "1234567890",
"name": "John Doe",
"admin": true,
"iat": 1516239022,
"exp": 1516242622
}

Good to know

• Not encrypted by default: In a standard signed JWT (JWS), Base64url encoding is not encryption—anyone with the token can read the payload. Never put passwords or secrets inside it.
• Always validate: Servers should verify the signature plus relevant claims like exp, nbf, iss, and aud before trusting the data.

unsignedToken = base64UrlEncode(header) + "." + base64UrlEncode(payload)
signature = base64UrlEncode(
HMAC_SHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)
)

then header.payload.signature gives us the token...

## Protected Routes

routes that requires authentication before accessing.
eg:- GET /profile

## JWt token verification

client login-> server sends token-> saves in local storage-> client requests http (GET /profile) ->
in HEADER, client sends Authorization: Bearer Token -> server -> server calls fastapi(backend) -> extracts token from Authorization Header-> verifies the signature, token, expiry(whether expired or not)-> using user_id or email in sub-> find user in the database -> returns the user-> otherwise sends 401 unauthorized

# AUthorization Header

# Bearer TOken

# Oauth2PasswordBearer

used when fastapi extracts the token from header-> returns token  
you can so manually or using Oauth2PasswordBearer

# get_current_user()
