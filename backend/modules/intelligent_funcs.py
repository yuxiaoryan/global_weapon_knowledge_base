import sys

sys.path.insert(0, "../")
from intelligent.llm.client import llm_client
from fastapi import APIRouter, Depends, Body, Request, HTTPException
from typing import List, Dict, Any
from data.db_conn_async import query_op, non_query_op
from intelligent.prompts.gensql import get_gensql_prompt
import data.tools as data_tools
import json
from validation.token_validation import token_required, security
from fastapi.security import HTTPAuthorizationCredentials
from uuid import UUID
from pydantic import BaseModel, Field


class QueryIn(BaseModel):
    q: str = Field(..., min_length=2, max_length=200)


config = None
with open("intelligent_config.json", "r", encoding="utf-8") as f:
    config = json.load(f)

router = APIRouter(prefix="/intelligent", tags=["intelligent"])

gensql_client = llm_client(
    base_url=config["agents"]["gensql_agent"]["base_url"],
    api_key=config["agents"]["gensql_agent"]["api_key"],
    agent_name="gensql_agent",
    model_name=config["agents"]["gensql_agent"]["model_name"],
)


async def query_record(username: str, query: str, think_content: str, sql_res: str):
    sql = """
    INSERT INTO intelligent_query_records (
        username, query, think_content, sql_res
    ) VALUES ($1, $2, $3, $4)
    RETURNING id
    """
    params = (username, query, think_content, sql_res)
    return await non_query_op(sql, params, True)


@router.post("/query", response_model=Dict[str, Any])
@token_required
async def intelligent_query_by_gensql(
    request: Request,
    payload: QueryIn,
    creds: HTTPAuthorizationCredentials = Depends(security),
):
    q = payload.q
    prompt = get_gensql_prompt(
        q,
        data_tools.get_weapon_knowledge_tables(),
    )
    resp = None
    username = request.state.user["username"]
    if username == "aitest2":
        resp = gensql_client.process_test(
            "gensql_client_log/2025-11-18 00:44:06/c0217633978433757b02e641abd64d0836d5f697bc661db6d80e72.json"
        )
    else:
        resp = gensql_client.process(prompt)
    sql = resp["content"]
    reasoning = resp["reasoning_content"]
    data = []
    # print(sql)
    success = False
    if sql != "":
        try:
            data = await query_op(sql, {})
            success = True

        except:
            sql += "\nerror: 该sql不可执行"
    if success:
        record_id = await query_record(username, q, reasoning, sql)
    return {"data": data, "sql": sql, "reasoning": reasoning}


@router.get("/get_queries", response_model=List[Dict[str, Any]])
@token_required
async def get_queries(request: Request):
    username = request.state.user["username"]
    sql = """
    select id, username, query, think_content, sql_res, created_at 
    from intelligent_query_records
    WHERE username = $1 
    """
    params = (username,)
    return await query_op(sql, params)


@router.get("/requery_sql/{query_id}", response_model=List[Dict[str, Any]])
@token_required
async def requery_sql(request: Request, query_id: UUID):
    username = request.state.user["username"]
    sql = """
    select id, username, sql_res
    from intelligent_query_records
    WHERE username = $1 AND id = $2
    """
    row = await query_op(sql, (username, str(query_id)))
    if not row:  # 记录不存在
        raise HTTPException(404, "Record not found")
    try:
        sql = row[0]["sql_res"]
        data = await query_op(sql, [])
        return data
    except:
        return []
