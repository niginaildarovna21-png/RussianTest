import sys
sys.path.insert(0, r"C:\russian_tests_app")

import json
import psycopg2
import config

JSON_PATH = r"C:\russian_tests_app\questions.json"

print("=" * 50)
print("IMPORT QUESTIONS TO POSTGRESQL")
print("=" * 50)

with open(JSON_PATH, "r", encoding="utf-8") as f:
    data = json.load(f)

class_config = data["classConfig"]
questions_db = data["questionsDB"]

conn = psycopg2.connect(
    host=config.DB_HOST,
    port=config.DB_PORT,
    dbname=config.DB_NAME,
    user=config.DB_USER,
    password=config.DB_PASSWORD
)
conn.autocommit = False
cur = conn.cursor()

print("Cleaning up old data...")
cur.execute("TRUNCATE options, questions, nested_subsections, subsections, sections, classes RESTART IDENTITY CASCADE;")
print("[OK] Tables cleared")


def get_or_create_class(name):
    cur.execute("SELECT id FROM classes WHERE name = %s;", (name,))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute("INSERT INTO classes (name) VALUES (%s) RETURNING id;", (name,))
    return cur.fetchone()[0]


def get_or_create_section(class_id, name):
    cur.execute("SELECT id FROM sections WHERE class_id = %s AND name = %s;", (class_id, name))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute("INSERT INTO sections (class_id, name) VALUES (%s, %s) RETURNING id;", (class_id, name))
    return cur.fetchone()[0]


def get_or_create_subsection(section_id, name):
    cur.execute("SELECT id FROM subsections WHERE section_id = %s AND name = %s;", (section_id, name))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute("INSERT INTO subsections (section_id, name) VALUES (%s, %s) RETURNING id;", (section_id, name))
    return cur.fetchone()[0]


def get_or_create_nested(subsection_id, name):
    cur.execute("SELECT id FROM nested_subsections WHERE subsection_id = %s AND name = %s;", (subsection_id, name))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute("INSERT INTO nested_subsections (subsection_id, name) VALUES (%s, %s) RETURNING id;", (subsection_id, name))
    return cur.fetchone()[0]


def insert_question(section_id, subsection_id, nested_id, q):
    q_text = q.get("text", "")
    q_explanation = q.get("explanation", "")
    q_correct = q.get("correct", 0)
    q_options = q.get("options", [])
    q_original_id = q.get("id", None)

    cur.execute(
        "INSERT INTO questions (section_id, subsection_id, nested_subsection_id, original_id, question_text, explanation, correct_option) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING id;",
        (section_id, subsection_id, nested_id, q_original_id, q_text, q_explanation, q_correct)
    )
    question_id = cur.fetchone()[0]

    for pos, opt_text in enumerate(q_options):
        if opt_text is None:
            print("  [WARN] Skipping null option at position " + str(pos) + " for question id=" + str(q_original_id))
            continue
        cur.execute(
            "INSERT INTO options (question_id, position, option_text) VALUES (%s, %s, %s);",
            (question_id, pos, opt_text)
        )

    return question_id


total_questions = 0
total_sections = 0

for class_id_str in sorted(questions_db.keys()):
    class_data = questions_db[class_id_str]
    if not isinstance(class_data, dict):
        continue

    class_name = class_id_str + " класс"
    db_class_id = get_or_create_class(class_name)
    print()
    print("[" + class_name + "] (id=" + str(db_class_id) + ")")

    for section_name, section_data in class_data.items():
        db_section_id = get_or_create_section(db_class_id, section_name)
        total_sections += 1
        section_count = 0

        if isinstance(section_data, list):
            for q in section_data:
                insert_question(db_section_id, None, None, q)
                section_count += 1

        elif isinstance(section_data, dict):
            for sub_name, sub_data in section_data.items():
                db_sub_id = get_or_create_subsection(db_section_id, sub_name)

                if isinstance(sub_data, list):
                    for q in sub_data:
                        insert_question(db_section_id, db_sub_id, None, q)
                        section_count += 1

                elif isinstance(sub_data, dict):
                    for nested_name, nested_data in sub_data.items():
                        db_nested_id = get_or_create_nested(db_sub_id, nested_name)
                        if isinstance(nested_data, list):
                            for q in nested_data:
                                insert_question(db_section_id, db_sub_id, db_nested_id, q)
                                section_count += 1

        print("  " + section_name + ": " + str(section_count) + " questions")
        total_questions += section_count

conn.commit()
cur.close()
conn.close()

print()
print("=" * 50)
print("IMPORTED:")
print("  Sections: " + str(total_sections))
print("  Questions: " + str(total_questions))
print("=" * 50)
print("DONE")