import sys

sys.path.insert(0, "../")
import os


def get_weapon_knowledge_tables():
    return [
        os.path.basename(f).split(".")[0]
        for f in os.listdir("../data/knowledge_data_ddl")
    ]
