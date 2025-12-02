import sys

sys.path.insert(0, "../")

from data.db_conn import query_op

prompt = (
    lambda table_info, user_query: f"""
你是一名资深数据库工程师，只根据下方提供的表结构，将用户的“自然语言查询”转换成一条可执行的 PostgreSQL SQL 语句，并严格遵守以下规则：

1. 仅使用标准 PostgreSQL 语法，禁止输出多行 SQL 或注释。
2. 字段名、表名必须与下方结构完全一致，禁止造字段。
3. 如果描述涉及时间范围，默认按文本字段 commission_date 的“年份”前缀匹配；如需要 cast，请使用 PostgreSQL 安全转换。
4. 如果描述中出现“最大”“最小”“平均”“总和”等聚合词，使用相应聚合函数；若出现“大于”“小于”“等于”等比较词，使用 WHERE 子句。
5. 若出现分组或排序需求，请显式写出 GROUP BY、ORDER BY。
6. 禁止输出 Markdown 代码块标记，只返回裸 SQL。
7. 如果你认为根据现有表信息无法写出满足用户查询要求的SQL，则返回空字符串

【表信息】
{table_info}


【示例】
用户：查询最大下潜深度大于 300 的潜艇
SQL：SELECT id, platform_name as "潜艇名", max_depth_m as "最大下潜深度" FROM submarine_table WHERE max_depth_m > 300;

用户：查询各国飞机种类数量
SQL：SELECT district as "国家/地区", count(id) as "飞机种类数量" FROM aircraft_table group by district;

用户：查询 2020 年后服役的舰艇并按满载排水量降序
SQL：SELECT id,  FROM ship_table WHERE commission_date >= '2020' ORDER BY full_displacement_t DESC;

----------------
自然语言查询：{user_query}
SQL：

"""
)


def get_gensql_prompt(user_query, tables):
    table_info_sql = """
        select
            string_agg (col_info, '\n') as res
        from
            (
                SELECT
                    col.table_name || '.' || col.column_name || ' is ' || '''' || d.description || '''' as col_info
                FROM
                    information_schema.columns col
                    JOIN pg_class c ON c.relname = col.table_name
                    LEFT JOIN pg_description d ON d.objoid = c.oid
                    AND d.objsubid = col.ordinal_position
                WHERE
                    col.table_name in ({})
                ORDER BY
                    col.table_name,
                    col.ordinal_position
            )
    """.format(
        ",".join([f"'{t}'" for t in tables])
    )
    table_info_data = query_op(table_info_sql, {})
    return prompt(table_info=table_info_data[0]["res"], user_query=user_query)


if __name__ == "__main__":
    print(prompt.format("aa", "bb"))
