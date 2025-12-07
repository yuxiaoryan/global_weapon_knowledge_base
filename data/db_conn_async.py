import asyncpg
from decimal import Decimal
from datetime import date
import logging
from typing import Optional, Sequence, Any, Dict, List, Union
import asyncio

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

dsn = {
    "host": "localhost",
    "port": 5432,
    "database": "militaryapp",  # asyncpg 使用 database 而不是 dbname
    "user": "postgres",
    "password": "qwer1234",
}

# 连接池全局变量
_pool: Optional[asyncpg.pool.Pool] = None


async def get_pool() -> asyncpg.pool.Pool:
    global _pool
    if _pool is None:
        _pool = await asyncpg.create_pool(
            **dsn,
            min_size=1,
            max_size=10,
            command_timeout=60,
        )
    return _pool


async def close_pool() -> None:
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
        logging.info("数据库连接池已关闭")


async def non_query_op(
    sql: str,
    params: Optional[Union[Dict[str, Any], Sequence[Any]]] = None,
    returning_id: bool = False,
) -> Optional[int]:
    pool = await get_pool()

    try:
        if returning_id:
            async with pool.acquire() as conn:
                async with conn.transaction():
                    if params:
                        if isinstance(params, dict):
                            param_values = list(params.values())
                            new_id = await conn.fetchval(sql, *param_values)
                        else:
                            new_id = await conn.fetchval(sql, *params)
                    else:
                        new_id = await conn.fetchval(sql)

                    logging.info("插入成功，新记录 id = %s", new_id)
                    return new_id
        else:
            async with pool.acquire() as conn:
                async with conn.transaction():
                    if params:
                        if isinstance(params, dict):
                            param_values = list(params.values())
                            result = await conn.execute(sql, *param_values)
                        else:
                            result = await conn.execute(sql, *params)
                    else:
                        result = await conn.execute(sql)

                    # 解析受影响的行数
                    if "UPDATE" in sql.upper():
                        rows_affected = int(result.split()[-1])
                    elif "DELETE" in sql.upper():
                        rows_affected = int(result.split()[-1])
                    else:
                        rows_affected = 1  # 对于INSERT，默认为1

                    logging.info("受影响的行数: %s", rows_affected)
                    return None

    except Exception as e:
        logging.error("数据库错误: %s", e)
        raise


async def query_op(
    sql: str,
    params: Optional[Union[Dict[str, Any], Sequence[Any]]] = None,
    fetch_one: bool = False,
) -> Union[List[Dict[str, Any]], Dict[str, Any], None]:
    pool = await get_pool()

    try:
        async with pool.acquire() as conn:
            if params:
                if isinstance(params, dict):
                    param_values = list(params.values())
                    if fetch_one:
                        row = await conn.fetchrow(sql, *param_values)
                        return dict(row) if row else None
                    else:
                        rows = await conn.fetch(sql, *param_values)
                        return [dict(r) for r in rows]
                else:
                    if fetch_one:
                        row = await conn.fetchrow(sql, *params)
                        return dict(row) if row else None
                    else:
                        rows = await conn.fetch(sql, *params)
                        return [dict(r) for r in rows]
            else:
                if fetch_one:
                    row = await conn.fetchrow(sql)
                    return dict(row) if row else None
                else:
                    rows = await conn.fetch(sql)
                    return [dict(r) for r in rows]

    except Exception as e:
        logging.error("查询错误: %s", e)
        raise
