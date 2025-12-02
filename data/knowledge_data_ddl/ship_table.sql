CREATE TABLE
    ship_table (
        id serial PRIMARY KEY, -- 自增主键
        district varchar(60) NOT NULL, -- 国家/地区
        platform_name varchar(120) NOT NULL UNIQUE, -- 装备型号
        platform_type varchar(60) NOT NULL, -- 类型（核潜艇/常规潜艇/驱逐舰等）
        crew_num integer CHECK (crew_num >= 0), -- 船员数
        length_m decimal(20, 2),
        beam_m decimal(20, 2),
        draft_m decimal(20, 2),
        full_displacement_t decimal(20, 2),
        displacement_t decimal(20, 2),
        operator text,
        commission_date text, -- 服役时间
        propulsion_system text, -- 推进系统描述
        sensors_ew text, -- 传感器/电子战系统
        weapons_payload text -- 武器/搭载
    );

COMMENT ON TABLE ship_table IS '水面舰艇基本信息表';

COMMENT ON COLUMN ship_table.id IS '自增主键';

COMMENT ON COLUMN ship_table.district IS '国家/地区';

COMMENT ON COLUMN ship_table.platform_name IS '装备型号';

COMMENT ON COLUMN ship_table.platform_type IS '类型（驱逐舰/护卫舰/航母等）';

COMMENT ON COLUMN ship_table.crew_num IS '船员数';

COMMENT ON COLUMN ship_table.max_speed_kts IS '最大速度(kt)';

COMMENT ON COLUMN ship_table.length_m IS '长度(m)';

COMMENT ON COLUMN ship_table.beam_m IS '宽度(m)';

COMMENT ON COLUMN ship_table.draft_m IS '吃水(m)';

COMMENT ON COLUMN ship_table.full_displacement_t IS '满载排水量(t)';

COMMENT ON COLUMN ship_table.displacement_t IS '标准排水量(t)';

COMMENT ON COLUMN ship_table.operator IS '操作者';

COMMENT ON COLUMN ship_table.propulsion_system IS '推进系统描述';

COMMENT ON COLUMN ship_table.commission_date IS '服役时间';

COMMENT ON COLUMN ship_table.sensors_ew IS '传感器/电子战系统';

COMMENT ON COLUMN ship_table.weapons_payload IS '武器/搭载';