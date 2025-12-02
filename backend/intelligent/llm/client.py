import os
from volcenginesdkarkruntime import Ark
from intelligent.prompts.gensql import get_gensql_prompt
import data.tools as data_tools
import json
from datetime import datetime
import time
import logging


class llm_client:
    def __init__(self, base_url, api_key, agent_name, model_name):
        self.client = Ark(
            base_url=base_url,
            api_key=api_key,
        )
        self.model_name = model_name

        self.log_dir = f"{agent_name}_log"

    def log_resp(self, response):
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        log_now_dir = f"{self.log_dir}/{now}"

        os.makedirs(log_now_dir, exist_ok=True)

        d = response

        id = "s" + str(time.time_ns())
        resp_file = f"{log_now_dir}/{id}.json"
        try:
            id = "c" + d["id"]
            resp_file = f"{log_now_dir}/{id}.json"
        except:
            logging.error(f"{resp_file} has no id")
        with open(resp_file, "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=2)

    def read_resp_log(self, path):
        data = None
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)  # data 就是 dict
        return data

    def parse_resp_v1(self, resp):
        completion_tokens = resp["usage"]["completion_tokens"]
        reasoning_tokens = resp["usage"]["completion_tokens_details"][
            "reasoning_tokens"
        ]
        result_tokens = completion_tokens - reasoning_tokens

        return {
            "content": resp["choices"][0]["message"]["content"],
            "reasoning_content": resp["choices"][0]["message"]["reasoning_content"],
            "usage": {
                "prompt_tokens": resp["usage"]["prompt_tokens"],
                "reasoning_tokens": reasoning_tokens,
                "result_tokens": result_tokens,
            },
        }

    def process_test(self, path):
        data = None
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)  # data 就是 dict
        return self.parse_resp_v1(data)

    # 直接访问字段
    def process(self, prompt):
        response = self.client.chat.completions.create(
            # 指定您创建的方舟推理接入点 ID，此处已帮您修改为您的推理接入点 ID
            model=self.model_name,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                    ],
                }
            ],
        )
        resp = response.model_dump(mode="json")

        self.log_resp(resp)
        return self.parse_resp_v1(resp)


if __name__ == "__main__":
    prompt = get_gensql_prompt(
        "中国速度最快的飞机是哪种？请给出这种飞机的全部数据",
        data_tools.get_weapon_knowledge_tables(),
    )
