import os
import bcrypt
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from fastapi import HTTPException, status, Cookie

JWT_SECRET: str = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_DAYS = 7

ADMIN_USERNAME: str = os.environ.get("ADMIN_USERNAME", "admin")
_raw_password = os.environ["ADMIN_PASSWORD"].encode()
ADMIN_PASSWORD_HASH: bytes = bcrypt.hashpw(_raw_password, bcrypt.gensalt())


def verify_password(plain: str) -> bool:
    return bcrypt.checkpw(plain.encode(), ADMIN_PASSWORD_HASH)


def create_token() -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS)
    return jwt.encode({"sub": ADMIN_USERNAME, "exp": expire}, JWT_SECRET, algorithm=JWT_ALGORITHM)


def require_auth(token: str | None = Cookie(default=None, alias="admin_token")) -> str:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Não autenticado")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username: str | None = payload.get("sub")
        if username != ADMIN_USERNAME:
            raise JWTError()
        return username
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")
