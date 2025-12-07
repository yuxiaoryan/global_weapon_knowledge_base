import sys

sys.path.insert(0, "../")
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import uvicorn
from modules import weapon_data_get, intelligent_funcs, user_manage
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)
app = FastAPI(
    title="weapon-knowledge-base",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境改成 ["http://localhost:5173"] 或真实域名
    allow_credentials=True,
    allow_methods=["*"],  # GET/POST/PUT/DELETE 等全部放行
    allow_headers=["*"],  # 任意请求头
)

app.include_router(weapon_data_get.router)
app.include_router(intelligent_funcs.router)
app.include_router(user_manage.router)

# 使用 HTTPBearer（会自动配置安全方案）


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
