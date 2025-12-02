import psycopg2
from decimal import Decimal
from datetime import date
import logging
from typing import Optional, Sequence, Any, Dict, List
from psycopg2.extras import RealDictCursor

logging.basicConfig(
    level=logging.INFO,  # 级别调到 INFO
    format="%(asctime)s [%(levelname)s] %(message)s",
)

dsn = {
    "host": "localhost",
    "port": 5432,
    "dbname": "militaryapp",
    "user": "postgres",
    "password": "qwer1234",
}


# 统一日志格式（只需配一次）
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s"
)


def non_query_op(
    sql: str,
    params: Optional[Dict[str, Any] | Sequence[Any]] = None,
    returning_id: bool = False,
) -> Optional[int]:
    conn = None
    try:
        conn = psycopg2.connect(**dsn)
        with conn.cursor() as cur:
            cur.execute(sql, params)
            if returning_id:
                new_id = cur.fetchone()[0]
                conn.commit()
                logging.info("插入成功，新记录 id = %s", new_id)
            else:
                conn.commit()
                logging.info("受影响的行数: %s", cur.rowcount)
                return None
    except psycopg2.Error as e:
        logging.error("数据库错误: %s", e)
        if conn:
            conn.rollback()
    finally:
        if conn:
            conn.close()


def query_op(
    sql: str,
    params: Optional[Dict[str, Any] | Sequence[Any]] = None,
    fetch_one: bool = False,
) -> List[Dict[str, Any]] | Dict[str, Any] | None:

    conn = None
    try:
        conn = psycopg2.connect(**dsn)
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(sql, params)
            if fetch_one:
                row = cur.fetchone()
                return dict(row) if row else None
            else:
                rows = cur.fetchall()
                return [dict(r) for r in rows]
    except psycopg2.Error as e:
        logging.error("查询错误: %s", e)
        raise
    finally:
        if conn:
            conn.close()


# ---------- 使用示例 ----------
if __name__ == "__main__":
    # 1. 插入
    insert_sql = """
        INSERT INTO submarine_table
        (district, platform_name, platform_type, crew_num, max_speed_kts,
         max_depth_m, length_m, beam_m, draft_m, displacement_t,
         propulsion_system, commission_date, sensors_ew, weapons_payload)
        VALUES
        (%(district)s, %(platform_name)s, %(platform_type)s, %(crew_num)s, %(max_speed_kts)s,
         %(max_depth_m)s, %(length_m)s, %(beam_m)s, %(draft_m)s, %(displacement_t)s,
         %(propulsion_system)s, %(commission_date)s, %(sensors_ew)s, %(weapons_payload)s)
        RETURNING id;
    """
    # new_row = {
    #     "district": "中国",
    #     "platform_name": "093B",
    #     "platform_type": "攻击型核潜艇",
    #     "crew_num": 100,
    #     "max_speed_kts": 30.0,
    #     "max_depth_m": 500,
    #     "length_m": 110.0,
    #     "beam_m": 11.0,
    #     "draft_m": 8.5,
    #     "displacement_t": 7000,
    #     "propulsion_system": "压水堆+蒸汽轮机",
    #     "commission_date": "2020-12-01",
    #     "sensors_ew": "球形声呐",
    #     "weapons_payload": "鱼-6 鱼雷",
    # }
    # execute_once(insert_sql, new_row, returning_id=True)

    # 2. 更新
    # update_sql = """
    #     UPDATE submarine_table
    #     SET max_depth_m = %(max_depth_m)s, weapons_payload = %(weapons_payload)s
    #     WHERE id = %(id)s;
    # """
    # execute_once(
    #     update_sql, {"max_depth_m": 590, "weapons_payload": "鱼-10 鱼雷", "id": 4}
    # )

    # 3. 删除
    delete_sql = "DELETE FROM submarine_table WHERE district = %(district)s;"
    non_query_op(delete_sql, {"district": "中国"})
