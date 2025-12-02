CREATE TABLE
    aircraft_table (
        id serial PRIMARY KEY, -- 自增主键
        district varchar(60) NOT NULL, -- 国家/地区
        platform_name varchar(120) NOT NULL UNIQUE, -- 装备型号
        platform_type varchar(60) NOT NULL, -- 类型（核潜艇/常规潜艇/驱逐舰等）
        crew_num integer CHECK (crew_num >= 0), -- 船员数
        wingspan_m decimal(20, 2),
        min_speed_kts decimal(20, 2),
        max_speed_kts decimal(20, 2),
        height_m decimal(20, 2),
        length_m decimal(20, 2),
        empty_weight_kg decimal(20, 2),
        max_payload_kg decimal(20, 2),
        max_weight_kg decimal(20, 2),
        commission_date text, -- 服役时间
        propulsion_system text, -- 推进系统描述
        sensors_ew text, -- 传感器/电子战系统
        weapons_payload text -- 武器/搭载
    );

COMMENT ON TABLE aircraft_table IS '飞机基本信息表';

COMMENT ON COLUMN aircraft_table.id IS '自增主键';

COMMENT ON COLUMN aircraft_table.district IS '国家/地区';

COMMENT ON COLUMN aircraft_table.platform_name IS '装备型号';

COMMENT ON COLUMN aircraft_table.platform_type IS '类型（战斗机/轰炸机/预警机等）';

COMMENT ON COLUMN aircraft_table.crew_num IS '机组人数';

COMMENT ON COLUMN aircraft_table.min_speed_kts IS '最小速度(kt)';

COMMENT ON COLUMN aircraft_table.max_speed_kts IS '最大速度(kt)';

COMMENT ON COLUMN aircraft_table.wingspan_m IS '翼展(m)';

COMMENT ON COLUMN aircraft_table.height_m IS '高度(m)';

COMMENT ON COLUMN aircraft_table.length_m IS '长度(m)';

COMMENT ON COLUMN aircraft_table.empty_weight_kg IS '空重(kg)';

COMMENT ON COLUMN aircraft_table.max_payload_kg IS '最大载荷(kg)';

COMMENT ON COLUMN aircraft_table.max_weight_kg IS '最大重量(kg)';

COMMENT ON COLUMN aircraft_table.commission_date IS '服役时间';

COMMENT ON COLUMN aircraft_table.propulsion_system IS '推进系统描述';

COMMENT ON COLUMN aircraft_table.sensors_ew IS '传感器/电子战系统';

COMMENT ON COLUMN aircraft_table.weapons_payload IS '武器/搭载';