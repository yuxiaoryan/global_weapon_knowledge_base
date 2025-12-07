import sys

sys.path.insert(0, "../")
from fastapi import APIRouter, HTTPException, Depends, status, Request
from pydantic import BaseModel, EmailStr, field_validator
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import hashlib

import bcrypt
from data.db_conn_async import query_op, non_query_op
import re
import time

from validation.token_validation import (
    tokenMap,
    generate_token,
    token_required,
    security,
)

from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/users", tags=["用户管理"])

# ========== 数据模型 ==========


class UserRegister(BaseModel):
    username: str
    password: str
    email: EmailStr = None
    phone: Optional[str] = None
    nickname: Optional[str] = None

    @field_validator("username")
    @classmethod
    def validate_username(cls, v):
        if len(v) < 3 or len(v) > 50:
            raise ValueError("用户名长度必须在3-50个字符之间")
        if not re.match(r"^[a-zA-Z0-9_]+$", v):
            raise ValueError("用户名只能包含字母、数字和下划线")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError("密码长度至少6位")
        if len(v) > 100:
            raise ValueError("密码长度不能超过100位")
        return v

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v):
        if v and not re.match(r"^1[3-9]\d{9}$", v):
            raise ValueError("手机号码格式不正确")
        return v


class UserLogin(BaseModel):
    username: str
    password: str
    remember_me: bool = False


class UserUpdate(BaseModel):
    nickname: Optional[str] = None
    phone: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v):
        if v and not re.match(r"^1[3-9]\d{9}$", v):
            raise ValueError("手机号码格式不正确")
        return v


class ChangePassword(BaseModel):
    old_password: str
    new_password: str

    @field_validator("new_password")
    def validate_new_password(cls, v):
        if len(v) < 6:
            raise ValueError("新密码长度至少6位")
        return v


class UserResponse(BaseModel):
    user_id: int
    username: str
    nickname: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    status: str
    created_at: datetime
    last_login_at: Optional[datetime]


class LoginResponse(BaseModel):
    """登录响应模型"""

    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    nickname: Optional[str]
    expires_in: int


# ========== 工具函数 ==========


def generate_salt():
    """生成随机盐值"""
    return bcrypt.gensalt().decode("utf-8")


def hash_password(password: str, salt: str = None) -> tuple:
    """使用bcrypt加密密码"""
    if not salt:
        salt = generate_salt()

    # 使用bcrypt哈希密码
    password_bytes = password.encode("utf-8")
    salt_bytes = salt.encode("utf-8") if isinstance(salt, str) else salt

    hashed = bcrypt.hashpw(password_bytes, salt_bytes)
    return hashed.decode("utf-8"), salt


def verify_password(password: str, hashed_password: str) -> bool:
    """验证密码"""
    try:
        return bcrypt.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


# ========== 数据库操作函数 ==========


async def check_user_exists(username: str, email: str = None) -> bool:
    """检查用户名或邮箱是否已存在"""

    sql = """
    SELECT COUNT(*) as count FROM users 
    WHERE username = $1 AND status != 'deleted'
    """
    params = (username,)
    result1 = await query_op(sql, params)

    sql = "SELECT COUNT(*) as count FROM users WHERE email = $1 AND status != 'deleted'"
    params = (email,)
    result2 = await query_op(sql, params)

    msg = ""
    if result1[0]["count"]:
        msg += "用户名已存在 "
    if result2[0]["count"]:
        msg += "邮箱已存在"

    return msg


async def create_user(user_data: UserRegister) -> int:
    """创建新用户"""

    msg = await check_user_exists(user_data.username, user_data.email)
    if msg != "":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

    hashed_password, salt = hash_password(user_data.password)

    # 构建SQL
    sql = """
    INSERT INTO users (
        username, password_hash, password_salt, email, phone, nickname, status
    ) VALUES ($1, $2, $3, $4, $5, $6, 'active')
    RETURNING user_id
    """

    params = (
        user_data.username,
        hashed_password,
        salt,
        user_data.email,
        user_data.phone,
        user_data.nickname or user_data.username,
    )

    try:
        new_id = await non_query_op(sql, params, returning_id=True)
        return new_id
    except Exception as e:
        # 检查是否为唯一约束冲突
        if "unique constraint" in str(e).lower():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="用户名或邮箱已存在"
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建用户失败: {str(e)}",
        )


async def authenticate_user(username: str, password: str) -> Optional[Dict]:
    """验证用户身份"""
    # 查询用户信息（包括密码哈希）
    sql = """
    SELECT user_id, username, password_hash, password_salt, nickname, email, 
           phone, status, last_login_at
    FROM users 
    WHERE (username = $1 OR email = $2) AND status = 'active'
    """

    params = (username, username)
    result = await query_op(sql, params)

    if not result:
        return None

    user = result[0]

    # 验证密码
    if verify_password(password, user["password_hash"]):
        # 更新最后登录时间
        update_sql = "UPDATE users SET last_login_at = NOW() WHERE user_id = $1"
        await non_query_op(update_sql, (user["user_id"],))

        # 移除密码信息
        user.pop("password_hash", None)
        user.pop("password_salt", None)
        return user

    return None


async def get_user_by_id(user_id: int) -> Optional[Dict]:
    """根据ID获取用户信息"""
    sql = """
    SELECT user_id, username, nickname, email, phone, 
           status, created_at, last_login_at
    FROM users 
    WHERE user_id = $1 AND status = 'active'
    """

    result = await query_op(sql, (user_id,))
    return result[0] if result else None


async def get_user_by_username(username: str) -> Optional[Dict]:
    """根据ID获取用户信息"""
    sql = """
    SELECT user_id, username, nickname, email, phone, 
           status, created_at, last_login_at
    FROM users 
    WHERE username = $1 AND status = 'active'
    """

    result = await query_op(sql, (username,))
    return result[0] if result else None


async def update_user_info(username: str, update_data: UserUpdate) -> bool:
    """更新用户信息"""
    # 构建更新字段
    update_fields = []
    params = []
    cnt = 1

    if update_data.nickname is not None:
        update_fields.append(f"nickname = ${cnt}")
        params.append(update_data.nickname)
        cnt += 1

    # if update_data.email is not None:
    #     # 检查邮箱是否已被其他用户使用
    #     check_sql = (
    #         "SELECT COUNT(*) as count FROM users WHERE email = $1 AND username != $2"
    #     )
    #     check_result = await query_op(check_sql, (update_data.email, username))
    #     if check_result and check_result[0]["count"] > 0:
    #         raise HTTPException(
    #             status_code=status.HTTP_400_BAD_REQUEST, detail="邮箱已被其他用户使用"
    #         )
    #     update_fields.append("email = $1")
    #     params.append(update_data.email)

    if update_data.phone is not None:
        update_fields.append(f"phone = ${cnt}")
        params.append(update_data.phone)
        cnt += 1

    if not update_fields:
        return True

    # 添加更新时间
    update_fields.append("updated_at = NOW()")

    # 构建完整SQL
    sql = f"UPDATE users SET {', '.join(update_fields)} WHERE username = ${cnt}"
    params.append(username)
    cnt += 1

    print(sql, params)

    try:
        await non_query_op(sql, params)

        return True
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新用户信息失败: {str(e)}",
        )


@router.post(
    "/register", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED
)
async def register(user_data: UserRegister):
    # try:
    # 创建用户
    user_id = await create_user(user_data)

    # 获取创建的用户信息
    user = await get_user_by_id(user_id)

    return {
        "code": 200,
        "message": "注册成功",
        "data": {
            "user_id": user["user_id"],
            "username": user["username"],
            "nickname": user["nickname"],
            "email": user["email"],
            "created_at": (
                user["created_at"].isoformat() if user["created_at"] else None
            ),
        },
    }
    # except HTTPException as e:
    #     raise e
    # except Exception as e:
    #     raise HTTPException(
    #         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    #         detail=f"注册过程发生错误: {str(e)}",
    #     )


@router.post("/login", response_model=LoginResponse)
async def login(login_data: UserLogin):
    """
    用户登录

    - **username**: 用户名
    - **password**: 密码
    - **remember_me**: 是否记住登录状态 (影响token有效期)
    """
    # 验证用户身份
    user = await authenticate_user(login_data.username, login_data.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 检查用户状态
    if user["status"] != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="账户已被禁用"
        )

    # 生成访问令牌（实际项目中应使用JWT）
    access_token = generate_token(login_data.username)
    expires_in = 604800 if login_data.remember_me else 86400  # 7天或1天
    tokenMap.update(login_data.username, access_token, expires_in)

    # 实际项目中应存储token到数据库或Redis
    # 这里简化处理

    return LoginResponse(
        access_token=access_token,
        user_id=user["user_id"],
        username=user["username"],
        nickname=user["nickname"],
        expires_in=expires_in,
    )


@router.get("/profile", response_model=UserResponse)
@token_required
async def get_profile(
    request: Request, creds: HTTPAuthorizationCredentials = Depends(security)
):
    user = await get_user_by_username(request.state.user["username"])

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="用户不存在")

    return user


@router.put("/update_profile", response_model=Dict[str, Any])
@token_required
async def update_profile(request: Request, update_data: UserUpdate):
    """
    更新用户个人信息

    - **user_id**: 用户ID
    - **nickname**: 昵称 (可选)
    - **email**: 邮箱 (可选)
    - **phone**: 手机号 (可选)
    """
    username = request.state.user["username"]
    success = await update_user_info(username, update_data)

    if success:
        # 获取更新后的用户信息
        updated_user = await get_user_by_username(username)
        return {"code": 200, "message": "更新成功", "data": updated_user}

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="更新失败"
    )


@router.post("/logout", response_model=Dict[str, Any])
async def logout():
    """
    用户登出

    实际项目中需要使token失效
    """
    return {"code": 200, "message": "登出成功"}


@router.get("/check-username/{username}", response_model=Dict[str, Any])
async def check_username_availability(username: str):
    """
    检查用户名是否可用

    - **username**: 要检查的用户名
    """
    exists = await check_user_exists(username)

    return {"code": 200, "data": {"username": username, "available": not exists}}


# ========== 管理接口（可选） ==========


@router.get("/list", response_model=Dict[str, Any])
async def list_users(
    page: int = 1,
    page_size: int = 20,
    username: Optional[str] = None,
    status: Optional[str] = None,
):
    """
    获取用户列表（管理员接口）

    - **page**: 页码，默认1
    - **page_size**: 每页数量，默认20
    - **username**: 用户名筛选 (可选)
    - **status**: 状态筛选 (可选)
    """
    # 构建查询条件
    conditions = ["status != 'deleted'"]
    params = []

    if username:
        conditions.append("username ILIKE $1")
        params.append(f"%{username}%")

    if status:
        conditions.append("status = $1")
        params.append(status)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""

    # 计算总数
    count_sql = f"SELECT COUNT(*) as total FROM users {where_clause}"
    count_result = await query_op(count_sql, params)
    total = count_result[0]["total"] if count_result else 0

    # 计算分页
    offset = (page - 1) * page_size

    # 查询数据
    data_sql = f"""
    SELECT user_id, username, nickname, email, phone, status, 
           created_at, last_login_at
    FROM users 
    {where_clause}
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2
    """

    params.extend([page_size, offset])
    users = await query_op(data_sql, params)

    return {
        "code": 200,
        "data": {
            "users": users,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": total,
                "total_pages": (total + page_size - 1) // page_size,
            },
        },
    }
