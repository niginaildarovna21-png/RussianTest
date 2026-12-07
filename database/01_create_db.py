import sys
sys.path.insert(0, r'C:r\
russian_tests_app')

import psycopg2
import config

print("=" * 50)
print("CREATING DATABASE:", config.DB_NAME)
print("=" * 50)

conn = psycopg2.connect(
    host=config.DB_HOST,
    port=config.DB_PORT,
    dbname="postgres",
    user=config.DB_USER,
    password=config.DB_PASSWORD
)
conn.autocommit = True
cur = conn.cursor()

cur.execute("SELECT 1 FROM pg_database WHERE datname = %s;", (config.DB_NAME,))
exists = cur.fetchone()

if exists:
    print("[OK] Database already exists:", config.DB_NAME)
else:
    cur.execute(f'CREATE DATABASE {config.DB_NAME};')
    print("[OK] Database created:", config.DB_NAME)

cur.close()
conn.close()
print("=" * 50)
print("DONE")
