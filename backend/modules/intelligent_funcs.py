import sys

sys.path.insert(0, "../")
from intelligent.llm.client import llm_client
from fastapi import Body
from fastapi import APIRouter
from typing import List, Dict, Any
from data.db_conn import query_op
from intelligent.prompts.gensql import get_gensql_prompt
import data.tools as data_tools
import json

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


@router.post("/query", response_model=Dict[str, Any])
def intelligent_query_by_gensql(
    q: str = Body(
        ...,
        title="查询语句",
        description="用中文描述你想查询的飞机/舰艇/潜艇条件",
        example="中国速度最快的飞机是哪种？请给出这种飞机的全部数据",
        min_length=2,
        max_length=200,
    ),
    user_id: str = Body(..., title="用户ID", min_length=1),
    user_pwd: str = Body(..., title="用户密码", min_length=1),
):
    prompt = get_gensql_prompt(
        q,
        data_tools.get_weapon_knowledge_tables(),
    )
    resp = None
    if user_id == "test":
        resp = gensql_client.process_test(
            "gensql_client_log/2025-11-18 00:44:06/c0217633978433757b02e641abd64d0836d5f697bc661db6d80e72.json"
        )
    else:
        resp = gensql_client.process(prompt)
    sql = resp["content"]
    reasoning = resp["reasoning_content"]
    data = []
    # print(sql)
    if sql != "":
        try:
            data = query_op(sql, {})
        except:
            sql += "\nerror: 该sql不可执行"
    return {"data": data, "sql": sql, "reasoning": reasoning}
