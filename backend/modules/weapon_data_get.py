import sys

sys.path.insert(0, "../")
from fastapi import APIRouter, Request, Depends, Query
from typing import List, Dict, Any
from data.db_conn_async import query_op
from validation.token_validation import token_required, security

from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/weapons_data_get", tags=["weapons"])


@router.get("/all_meta", response_model=List[Dict[str, Any]])
@token_required
async def read_weapons(
    request: Request, creds: HTTPAuthorizationCredentials = Depends(security)
):
    sql = """
        SELECT 'ship-'   || id::text AS id, '舰艇' AS category, platform_name, district,
               NULLIF(commission_date,'0') AS commission_year
        FROM ship_table
        UNION ALL
        SELECT 'aircraft-'|| id::text, '飞机', platform_name, district,
               NULLIF(commission_date,'0')
        FROM aircraft_table
        UNION ALL
        SELECT 'submarine-'|| id::text, '潜艇', platform_name, district,
               NULLIF(commission_date,'0')
        FROM submarine_table
    """
    return await query_op(sql, {})


@router.get("/weapon_detail/{category_id}", response_model=Dict[str, Any])
@token_required
async def read_weapons(request: Request, category_id: str):
    try:
        category, id = category_id.split("-")
        id = int(id)
    except:
        return {}

    # 2. 构造 SQL（仅查一条）
    sql = f"""
        SELECT *
        FROM {category}_table
        WHERE id = $1
    """
    row = await query_op(sql, (id,))
    if row:
        return row[0]
    else:
        return {}
