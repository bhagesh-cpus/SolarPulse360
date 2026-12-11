
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from pwdlib import PasswordHash

from app.core.config import settings

password_hash = PasswordHash.recommended()

ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(data: dict, secret_key: str = None) -> str:
    key = secret_key or settings.JWT_SECRET_KEY

    if not key:
        raise ValueError("JWT_SECRET_KEY is not configured")

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        key,
        algorithm=ALGORITHM
    )


def decode_access_token(token: str, secret_key: str = None):
    key = secret_key or settings.JWT_SECRET_KEY

    if not key:
        return None

    try:
        return jwt.decode(
            token,
            key,
            algorithms=[ALGORITHM]
        )
    except JWTError:
        return None
