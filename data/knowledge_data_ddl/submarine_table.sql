CREATE TABLE
    submarine_table (
        id serial PRIMARY KEY, -- 自增主键
        district varchar(60) NOT NULL, -- 国家/地区
        platform_name varchar(120) NOT NULL UNIQUE, -- 装备型号
        platform_type varchar(60) NOT NULL, -- 类型（核潜艇/常规潜艇/驱逐舰等）
        crew_num integer CHECK (crew_num >= 0), -- 船员数
        max_speed_kts decimal(20, 2), -- 最大速度（节）
        max_depth_m decimal(20, 2), -- 最大深度（米）
        length_m decimal(20, 2), -- 长度（米）
        beam_m decimal(20, 2), -- 宽度（米）
        draft_m decimal(20, 2), -- 吃水（米）
        displacement_t decimal(20, 2), -- 排水量（吨）
        propulsion_system text, -- 推进系统描述
        commission_date text, -- 服役时间
        sensors_ew text, -- 传感器/电子战系统
        weapons_payload text -- 武器/搭载
    );

-- 中文注释（可选，方便维护）
COMMENT ON TABLE submarine_table IS '军用舰艇/潜艇基本参数表';

COMMENT ON COLUMN submarine_table.id IS '自增主键';

COMMENT ON COLUMN submarine_table.district IS '国家/地区';

COMMENT ON COLUMN submarine_table.platform_name IS '装备型号';

COMMENT ON COLUMN submarine_table.platform_type IS '类型';

COMMENT ON COLUMN submarine_table.crew_num IS '船员数';

COMMENT ON COLUMN submarine_table.max_speed_kts IS '最大速度(kt)';

COMMENT ON COLUMN submarine_table.max_depth_m IS '最大深度(m)';

COMMENT ON COLUMN submarine_table.length_m IS '长度(m)';

COMMENT ON COLUMN submarine_table.beam_m IS '宽度(m)';

COMMENT ON COLUMN submarine_table.draft_m IS '吃水(m)';

COMMENT ON COLUMN submarine_table.displacement_t IS '排水量(t)';

COMMENT ON COLUMN submarine_table.propulsion_system IS '推进系统';

COMMENT ON COLUMN submarine_table.commission_date IS '服役时间';

COMMENT ON COLUMN submarine_table.sensors_ew IS '传感器/电子战系统';

COMMENT ON COLUMN submarine_table.weapons_payload IS '武器/搭载';