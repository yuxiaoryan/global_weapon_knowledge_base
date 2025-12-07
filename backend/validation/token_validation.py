from fastapi import FastAPI, HTTPException, Request, status
from functools import wraps
from fastapi.security import HTTPBearer
import time
import secrets

security = HTTPBearer()


def generate_token(uid: str) -> str:
    return uid + "-" + secrets.token_urlsafe(32)


def parse_token(token: str):
    try:
        splited = token.split("-", 1)
        return splited[0], splited[1]
    except:
        return "", ""


class UserLoginToken:
    def __init__(self):
        self.tokens = {}

    def update(self, uid, token, expire):
        expire_at = int(time.time()) + expire
        self.tokens[uid] = {"token": token, "expire_at": expire_at}

    def validate(self, token):
        uid, _ = parse_token(token)
        if uid not in self.tokens:
            return False
        token_dict = self.tokens[uid]
        return (
            token_dict["token"] == token and int(time.time()) < token_dict["expire_at"]
        )


tokenMap = UserLoginToken()


def validate_token(token: str) -> bool:
    return tokenMap.validate(token)


def get_user_info_from_token(token: str) -> dict:
    return {"username": parse_token(token)[0]}


# Token验证装饰器
def token_required(func):
    @wraps(func)
    async def wrapper(request: Request, *args, **kwargs):

        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing or invalid authorization header",
            )

        token = auth_header.split(" ")[1]

        if not validate_token(token):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            )

        # 将验证后的用户信息添加到请求中
        user_info = get_user_info_from_token(token)
        request.state.user = user_info

        return await func(request, *args, **kwargs)

    return wrapper
