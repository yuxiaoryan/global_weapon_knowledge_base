CREATE TABLE
    intelligent_query_records (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
        username VARCHAR(50) NOT NULL,
        query text NOT NULL,
        think_content text,
        sql_res text,
        created_at timestamptz NOT NULL DEFAULT now ()
    );