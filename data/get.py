import requests
from bs4 import BeautifulSoup
import re
import pandas as pd
import random

dir_path = "raw"
countries = {
    "Australia": {"ch": "澳大利亚"},
    "United States": {"ch": "美国"},
    "Japan": {"ch": "日本"},
    "Taiwan": {"ch": "台湾"},
    "India": {"ch": "印度"},
    "South Korea": {"ch": "韩国"},
    "Vietnam+%5B1975-%5D": {"ch": "越南"},
    "Philippines": {"ch": "菲律宾"},
    "China": {"ch": "中国"},
}

columns1 = {
    "Type": {"numeric": False, "ch": "类型"},
    "Crew": {"numeric": True, "ch": "机组"},
    "Min Speed": {"numeric": True, "ch": "最小速度(kt)"},
    "Max Speed": {"numeric": True, "ch": "最大速度(kt)"},
    "Wingspan": {"numeric": True, "ch": "翼展(m)"},
    "Height": {"numeric": True, "ch": "高度(m)"},
    "Length": {"numeric": True, "ch": "长度(m)"},
    "Empty Weight": {"numeric": True, "ch": "空重(kg)"},
    "Max Payload": {"numeric": True, "ch": "最大载荷(kg)"},
    "Max Weight": {"numeric": True, "ch": "最大重量(kg)"},
    "Commissioned": {"numeric": True, "ch": "服役时间"},
    "Propulsion": {"numeric": False, "ch": "推进系统"},
}

columns2 = {
    "Type": {"numeric": False, "ch": "类型"},
    "Crew": {"numeric": True, "ch": "船员数"},
    "Max Speed": {"numeric": True, "ch": "最大速度(kt)"},
    "Length": {"numeric": True, "ch": "长度(m)"},
    "Beam": {"numeric": True, "ch": "宽度(m)"},
    "Draft": {"numeric": True, "ch": "吃水(m)"},
    "Displacement Full": {"numeric": True, "ch": "满载排水量(t)"},
    "Displacement": {"numeric": True, "ch": "排水量(t)"},
    "Operator": {"numeric": False, "ch": "操作者"},
    "Propulsion": {"numeric": False, "ch": "推进系统"},
    "Commissioned": {"numeric": True, "ch": "服役时间"},
}

columns3 = {
    "Type": {"numeric": False, "ch": "类型"},
    "Crew": {"numeric": True, "ch": "船员数"},
    "Max Speed": {"numeric": True, "ch": "最大速度(kt)"},
    "Max Depth": {"numeric": True, "ch": "最大深度(m)"},
    "Length": {"numeric": True, "ch": "长度(m)"},
    "Beam": {"numeric": True, "ch": "宽度(m)"},
    "Draft": {"numeric": True, "ch": "吃水(m)"},
    "Displacement": {"numeric": True, "ch": "排水量(t)"},
    "Propulsion": {"numeric": False, "ch": "推进系统"},
    "Commissioned": {"numeric": True, "ch": "服役时间"},
}

platforms = {
    "aircraft": {"ch": "飞机"},
    "ship": {"ch": "舰艇"},
    "submarine": {"ch": "潜艇"},
}


def get_table2(table, data_row):
    trs = table.find("tbody").find_all("tr")
    res = ""
    for tr in trs:
        head = tr.find("b").find("a").get_text()
        res += tr.get_text().replace("\t", "").replace("\n", " -  ") + "\n"
    head: str = table.find("thead").find("u").get_text()
    k = "武器/搭载"
    if head.find("Sensors") != -1:
        k = "传感器/电子战系统"
    data_row[k] = res


def get_kv(text: str, selected_columns):
    if ":" not in text:
        return None, None
    k, v = text.split(":")

    if k not in selected_columns:
        return None, None
    col_name = selected_columns[k]["ch"]
    if selected_columns[k]["numeric"]:
        num = 0
        try:
            num = re.findall(r"\d+\.?\d*", v)[0]
        except:
            pass
        return col_name, num
    else:
        return col_name, v


def get_info(url, selected_columns):
    response = requests.get(url)
    soup = BeautifulSoup(response.text, "html.parser")

    # get head
    header = soup.find("div", class_="page-header").find("h3").get_text()
    data_row = {"装备型号": header}

    sheet_div = soup.find_all("div", class_="col-lg-7")[1]
    tables = sheet_div.find_all("table")

    trs = tables[0].find_all("tr")
    for tr in trs:
        tds = tr.find_all("td")
        for td in tds:
            k, v = get_kv(td.get_text(), selected_columns)
            if k is None:
                continue
            data_row[k] = v
    for i in range(1, len(tables)):
        get_table2(tables[i], data_row)

    # trs = tables[1].find_all('tr')
    # for tr in trs:
    #     tds = tr.find_all("td")
    #     for td in tds:
    #         print(td.get_text())
    return data_row


def get_herfs(url, country):
    response = requests.get(url)
    if response.status_code != 200:
        print(f"Failed to retrieve the webpage. Status code: {response.status_code}")
        return

    soup = BeautifulSoup(response.text, "html.parser")
    divs = soup.find_all("div")
    link_dict = {}
    for div in divs:
        id_name = div.get("id")
        class_names = div.get("class")
        if id_name is not None and class_names is not None and "country" in class_names:
            if country != "" and country != id_name:
                continue
            link_dict[id_name] = []
            ul = div.find("ul")
            links = ul.find_all("a")
            for link in links:
                link_dict[id_name].append(link.get("href"))
    return link_dict


def store(data, path, column_names):

    dataframe = pd.DataFrame(
        data,
        columns=column_names,
    )
    dataframe.to_csv(path, index=False)


def download(platform, country, sample, attach=False):
    random.seed(1)
    country_ch = countries[country]["ch"]
    platform_ch = platforms[platform]["ch"]
    path = f"raw/{platform_ch}-{country_ch}.csv"

    herfs = get_herfs(f"https://cmano-db.com/{platform}/", "")

    data = []
    if attach:
        data = pd.read_csv(path).to_dict("records")
    now_length = len(data)

    idx = 0

    selected_columns = None
    if platform == "aircraft":
        selected_columns = columns1
    elif platform == "ship":
        selected_columns = columns2
    elif platform == "submarine":
        selected_columns = columns3
    column_names = (
        ["国家/地区", "装备型号"]
        + list(map(lambda x: selected_columns[x]["ch"], selected_columns))
        + ["传感器/电子战系统", "武器/搭载"]
    )
    herf_arr = herfs[country.replace(" ", "+")]
    for herf in herf_arr:
        if idx < now_length:
            idx += 1
            continue
        url = "https://cmano-db.com/" + herf
        if sample > 0 and random.randint(1, sample) != 2:
            continue
        data_row = get_info(url, selected_columns)
        data_row["国家/地区"] = country_ch
        # print(data_row)
        data.append(data_row)
        idx += 1
        if idx % 10 == 0:
            store(data, f"{dir_path}/{platform_ch}-{country_ch}.csv", column_names)
            print(f"\r {idx}/{len(herf_arr)}")
    store(data, f"{dir_path}/{platform_ch}-{country_ch}.csv", column_names)


if __name__ == "__main__":
    # download("aircraft", "United States", sample=0, attach=False)
    # download("aircraft", "Australia", sample=0)
    # download("aircraft", "South Korea", sample=0)
    # download("aircraft", "Japan", sample=0)
    # download("aircraft", "Taiwan", sample=0)
    # download("aircraft", "India", sample=0)
    # download("aircraft", "Vietnam+%5B1975-%5D", sample=0)
    # download("aircraft", "Philippines", sample=0)
    download("aircraft", "China", sample=0)

    # download("ship", "Australia", sample=0)
    # download("ship", "United States", sample=0)

    # download("ship", "Japan", sample=0)
    # download("ship", "Taiwan", sample=0)
    # download("ship", "India", sample=0)
    # download("ship", "Vietnam+%5B1975-%5D", sample=0)
    # download("ship", "Philippines", sample=0)
    # download("ship", "South Korea", sample=0)
    # download("ship", "China", sample=0)

    # download("submarine", "Australia", sample=0)
    # download("submarine", "United States", sample=0)

    # download("submarine", "Japan", sample=0)
    # download("submarine", "Taiwan", sample=0)
    # download("submarine", "India", sample=0)
    # download("submarine", "Vietnam+%5B1975-%5D", sample=0)
    # download("submarine", "Philippines", sample=0)
    # download("submarine", "South Korea", sample=0)
    # download("submarine", "China", sample=0)
