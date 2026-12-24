1. You generate a new refresh token.

But your backend doesn't store the old refresh token or revoke it.

This means the old refresh token remains cryptographically valid until its expiration.

For a real observatory system, I recommend introducing a database table:
user_sessions

---

id
user_id
token_jti
expires_at
is_revoked
created_at

Then:

1. Generate a refresh token with a unique jti.
2. Store its identifier in the database.
3. When refreshing, verify that the identifier is active.
4. Revoke the old identifier.
5. Generate and store a new identifier.
6. Return the new tokens.
   This will give you actual refresh-token rotation.

. admin endpoint to change user_role

class RoleUpdate(BaseModel):
role: Literal[UserRole.SUPERVISOR, UserRole.OPERATOR, UserRole.VIEWER]
model_config = ConfigDict(extra="forbid")

@router.patch("/users/{user_id}/role")
def update_user_role(
user_id: int,
payload: RoleUpdate,
db: Session = Depends(get_db),
current_admin: User = Depends(require_min_role(UserRole.ADMIN)),
):
if user_id == current_admin.id:
raise HTTPException(status_code=400, detail="Cannot change your own role")

    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = payload.role
    db.commit()
    db.refresh(user)
    return user

3. using hirearchy checking directly on the routes

@router.get("/reports")
def view_reports(user: User = Depends(require_min_role(UserRole.VIEWER))): # viewer, operator, supervisor, admin can all access
...

@router.post("/tasks")
def run_task(user: User = Depends(require_min_role(UserRole.OPERATOR))): # operator, supervisor, admin can access (viewer gets 403)
...

@router.post("/approve")
def approve(user: User = Depends(require_min_role(UserRole.SUPERVISOR))): # supervisor and admin can access
...
