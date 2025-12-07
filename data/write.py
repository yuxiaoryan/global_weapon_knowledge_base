from data.db_conn_async import non_query_op
import pandas as pd
import os

dir_path = "raw"


submarine_map = {
    "国家/地区": "district",
    "装备型号": "platform_name",
    "类型": "platform_type",
    "船员数": "crew_num",
    "最大速度(kt)": "max_speed_kts",
    "最大深度(m)": "max_depth_m",
    "长度(m)": "length_m",
    "宽度(m)": "beam_m",
    "吃水(m)": "draft_m",
    "排水量(t)": "displacement_t",
    "推进系统": "propulsion_system",
    "服役时间": "commission_date",
    "传感器/电子战系统": "sensors_ew",
    "武器/搭载": "weapons_payload",
}
aircraft_map = {
    "国家/地区": "district",
    "装备型号": "platform_name",
    "类型": "platform_type",
    "机组": "crew_num",
    "最小速度(kt)": "min_speed_kts",
    "最大速度(kt)": "max_speed_kts",
    "翼展(m)": "wingspan_m",
    "高度(m)": "height_m",
    "长度(m)": "length_m",
    "空重(kg)": "empty_weight_kg",
    "最大载荷(kg)": "max_payload_kg",
    "最大重量(kg)": "max_weight_kg",
    "服役时间": "commission_date",
    "推进系统": "propulsion_system",
    "传感器/电子战系统": "sensors_ew",
    "武器/搭载": "weapons_payload",
}

ship_map = {
    "国家/地区": "district",
    "装备型号": "platform_name",
    "类型": "platform_type",
    "船员数": "crew_num",
    "最大速度(kt)": "max_speed_kts",
    "长度(m)": "length_m",
    "宽度(m)": "beam_m",
    "吃水(m)": "draft_m",
    "满载排水量(t)": "full_displacement_t",
    "排水量(t)": "displacement_t",
    "操作者": "operator",
    "推进系统": "propulsion_system",
    "服役时间": "commission_date",
    "传感器/电子战系统": "sensors_ew",
    "武器/搭载": "weapons_payload",
}

choose = {
    "潜艇": {
        "map": submarine_map,
        "sql": """
        INSERT INTO submarine_table
        (district, platform_name, platform_type, crew_num, max_speed_kts,
         max_depth_m, length_m, beam_m, draft_m, displacement_t,
         propulsion_system, commission_date, sensors_ew, weapons_payload)
        VALUES
        (%(district)s, %(platform_name)s, %(platform_type)s, %(crew_num)s, %(max_speed_kts)s,
         %(max_depth_m)s, %(length_m)s, %(beam_m)s, %(draft_m)s, %(displacement_t)s,
         %(propulsion_system)s, %(commission_date)s, %(sensors_ew)s, %(weapons_payload)s)
        RETURNING id;
    """,
    },
    "飞机": {
        "map": aircraft_map,
        "sql": """INSERT INTO aircraft_table
        (district, platform_name, platform_type, crew_num,
        wingspan_m, min_speed_kts, max_speed_kts,
        height_m, length_m, empty_weight_kg,
        max_payload_kg, max_weight_kg,
        commission_date, propulsion_system, sensors_ew, weapons_payload)
        VALUES
        (%(district)s, %(platform_name)s, %(platform_type)s, %(crew_num)s,
        %(wingspan_m)s, %(min_speed_kts)s, %(max_speed_kts)s,
        %(height_m)s, %(length_m)s, %(empty_weight_kg)s,
        %(max_payload_kg)s, %(max_weight_kg)s,
        %(commission_date)s, %(propulsion_system)s, %(sensors_ew)s, %(weapons_payload)s)
        RETURNING id;""",
    },
    "舰艇": {
        "map": ship_map,
        "sql": """INSERT INTO ship_table
(district, platform_name, platform_type, crew_num,
 length_m, beam_m, draft_m,
 full_displacement_t, displacement_t,
 operator,
 commission_date, propulsion_system, sensors_ew, weapons_payload)
VALUES
(%(district)s, %(platform_name)s, %(platform_type)s, %(crew_num)s,
 %(length_m)s, %(beam_m)s, %(draft_m)s,
 %(full_displacement_t)s, %(displacement_t)s,
 %(operator)s,
 %(commission_date)s, %(propulsion_system)s, %(sensors_ew)s, %(weapons_payload)s)
RETURNING id;""",
    },
}
if __name__ == "__main__":
    files = os.listdir(dir_path)
    for file in files:
        hyper_platform_type = file.split("-")[0]
        if hyper_platform_type in choose:
            data_csv = pd.read_csv(f"{dir_path}/{file}").rename(
                columns=choose[hyper_platform_type]["map"]
            )
            for row in data_csv.to_dict(orient="records"):
                non_query_op(choose[hyper_platform_type]["sql"], row)
