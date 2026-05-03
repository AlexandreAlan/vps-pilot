from fastapi import APIRouter, HTTPException, Response, status, Depends
from pydantic import BaseModel
from ..auth import verify_password, create_token, ADMIN_USERNAME, require_auth

router = APIRouter()

COOKIE_NAME = "admin_token"
COOKIE_MAX_AGE = 60 * 60 * 24 * 7  # 7 days


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(body: LoginRequest, response: Response):
    if body.username != ADMIN_USERNAME or not verify_password(body.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas")
    token = create_token()
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="strict",
        secure=True,
        max_age=COOKIE_MAX_AGE,
        path="/",
    )
    return {"ok": True}


@router.post("/logout")
def logout(response: Response, _: str = Depends(require_auth)):
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(username: str = Depends(require_auth)):
    return {"username": username}
