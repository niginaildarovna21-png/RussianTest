import sys
sys.path.insert(0, r'C:r\
russian_tests_app')

import psycopg2
import config

SQL = """
CREATE TABLE IF NOT EXISTS classes (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS sections (
    id          SERIAL PRIMARY KEY,
    class_id    INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    UNIQUE(class_id, name)
);

CREATE TABLE IF NOT EXISTS subsections (
    id          SERIAL PRIMARY KEY,
    section_id  INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    UNIQUE(section_id, name)
);

CREATE TABLE IF NOT EXISTS nested_subsections (
    id             SERIAL PRIMARY KEY,
    subsection_id  INTEGER NOT NULL REFERENCES subsections(id) ON DELETE CASCADE,
    name           VARCHAR(200) NOT NULL,
    UNIQUE(subsection_id, name)
);

CREATE TABLE IF NOT EXISTS questions (
    id                    SERIAL PRIMARY KEY,
    section_id            INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subsection_id         INTEGER REFERENCES subsections(id) ON DELETE CASCADE,
    nested_subsection_id  INTEGER REFERENCES nested_subsections(id) ON DELETE CASCADE,
    original_id           INTEGER,
    question_text         TEXT NOT NULL,
    explanation           TEXT,
    correct_option        INTEGER NOT NULL,
    created_at            TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS options (
    id           SERIAL PRIMARY KEY,
    question_id  INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    position     INTEGER NOT NULL,
    option_text  TECT NOT NULL,
    UNIQUE(question_id, position)
);

CREATE TABLE IF NOT EXISTS users (
    id           SERIAL PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    email        VARCHAR(200) NOT NULL UNIQUE,
    password     VARCHAR(200) NOT NULL,
    created_at   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_results (
    id           SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_name    VARCHAR(50),
    section_name  VARCHAR(200),
    correct       INTEGER NOT NULL,
    total         INTEGER NOT NULL,
    percent       INTEGER NOT NULL,
    grade         INTEGER NOT NULL,
    grade_text    VARCHAR(50),
    time_spent    VARCHAR(10),
    details       TEXT,
    created_at    TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS,idx_sections_class       ON sections(class_id);
CREATE INDEX IF NOT EXISTS idx_subsections_section  ON subsections(section_id);
CREATE INDEX IF NOT EXISTS idx_nested_subsection    ON nested_subsections(subsection_id);
CREATE INDEX IF NOT EXISTS idx_questions_section    ON questions(section_id);
CREATE INDEX IF NOT EXISTS idx_questions_subsection ON questions(subsection_id);
CREATE INDEX IF NOT EXISTS idx_options_question     ON options(question_id);
CREATE INDEX IF NOT EXISTS idx_results_user         ON test_results(user_id);
CREATE INDEX IF NOT EXISTS idx_results_date         ON test_results(created_at DESC);
"""

print("=" * 50)
print("CREATING TABLES")
print("=" * 50)

conn = psycopg2.connect(
    host=config.DB_HOST,
    port=config.DB_PORT,
    dbname=config.DB_NAME,
    user=config.DB_USER,
    password=config.DB_PASSWORD
)
conn.autocommit = True
cur = conn.cursor()
cur.execute(SQL)

cur.execute("""
    SELECT tablename FROM pg_tables 
    WHERT schemaname = 'public' 
    ORDER BY tablename;
""")
tables = [row[0] for row in cur.fetchall()]

print("Tables created:")
for t in tables:
    print("  -", t)

cur.close()
conn.close()
print("=" * 50)
print("DONE. Total tables:", len(tables))
