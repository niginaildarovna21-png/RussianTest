import sys
sys.path.insert(0, r'D:\russian_tests\backend')
import psycopg2
import config

conn = psycopg2.connect(
    host=config.DB_HOST,
    port=config.DB_PORT,
    dbname=config.DB_NAME,
    user=config.DB_USER,
    password=config.DB_PASSWORD
)
cur = conn.cursor()

# Находим id 7 класса
cur.execute("SELECT id, name FROM classes WHERE name = '7 класс'")
class_row = cur.fetchone()
print(f"Класс: {class_row}")

if not class_row:
    print("7 класс не найден!")
    sys.exit(1)

class_id = class_row[0]

# Смотрим разделы 7 класса и количество подразделов
cur.execute("""
    SELECT s.id, s.name, COUNT(ss.id) as subsections
    FROM sections s
    LEFT JOIN subsections ss ON ss.section_id = s.id
    WHERE s.class_id = %s
    GROUP BY s.id, s.name
    ORDER BY s.id
""", (class_id,))

print()
print("Разделы 7 класса:")
for row in cur.fetchall():
    print(f"  ID={row[0]} | {row[1]} | подразделов: {row[2]}")

# Смотрим сами подразделы
cur.execute("""
    SELECT ss.id, ss.name, s.name
    FROM subsections ss
    JOIN sections s ON s.id = ss.section_id
    WHERE s.class_id = %s
    ORDER BY ss.id
""", (class_id,))

print()
print("Подразделы 7 класса:")
for row in cur.fetchall():
    print(f"  ID={row[0]} | {row[1]} | раздел: {row[2]}")

# Смотрим вопросы 7 класса
cur.execute("""
    SELECT s.name, COUNT(q.id)
    FROM sections s
    LEFT JOIN questions q ON q.section_id = s.id
    WHERE s.class_id = %s
    GROUP BY s.name
""", (class_id,))

print()
print("Вопросов в разделах 7 класса:")
for row in cur.fetchall():
    print(f"  {row[0]} | вопросов: {row[1]}")

cur.close()
conn.close()