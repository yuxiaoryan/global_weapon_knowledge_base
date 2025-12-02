import sys

sys.path.insert(0, "../")
from fastapi import APIRouter
from typing import List, Dict, Any
from data.db_conn import query_op

router = APIRouter(prefix="/weapons_data_get", tags=["weapons"])


@router.get("/all_meta", response_model=List[Dict[str, Any]])
def read_weapons():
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
    return query_op(sql, {})
