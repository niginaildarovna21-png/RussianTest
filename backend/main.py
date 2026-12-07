import sys
sys.path.insert(0, r"D:\russian_tests\backend")

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import psycopg2
import psycopg2.extras
import config
import hashlib

app = FastAPI(title="Russian Tests API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://niginaildarovna21-png.github.io", "http://127.0.0.1:8000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn():
    return psycopg2.connect(
        host=config.DB_HOST,
        port=config.DB_PORT,
        dbname=config.DB_NAME,
        user=config.DB_USER,
        password=config.DB_PASSWORD
    )


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


# ============================================
# МОДЕЛИ
# ============================================

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    class_name: str = None


class LoginRequest(BaseModel):
    email: str
    password: str

class UpdateNameRequest(BaseModel):
    user_id: int
    new_name: str

class UpdatePasswordRequest(BaseModel):
    user_id: int
    current_password: str
    new_password: str

class SaveResultRequest(BaseModel):
    user_id: int
    class_name: str
    section_name: str
    correct: int
    total: int
    percent: int
    grade: int
    grade_text: str
    time_spent: str
    details: str


# ============================================
# ROOT
# ============================================

@app.get("/")
def root():
    return {"status": "ok", "message": "Russian Tests API is running"}


# ============================================
# КЛАССЫ, РАЗДЕЛЫ, ПОДРАЗДЕЛЫ
# ============================================

@app.get("/api/classes")
def list_classes():
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, name FROM classes ORDER BY id;")
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/classes/{class_id}/sections")
def list_sections(class_id: int):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, name FROM sections WHERE class_id = %s ORDER BY id;", (class_id,))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/sections/{section_id}/subsections")
def list_subsections(section_id: int):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, name FROM subsections WHERE section_id = %s ORDER BY id;", (section_id,))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/questions")
def list_questions(section_id: int, subsection_id: int = None, limit: int = 10):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    if subsection_id:
        cur.execute("""
            SELECT id, question_text, explanation, correct_option
            FROM questions
            WHERE section_id = %s AND subsection_id = %s
            ORDER BY RANDOM()
            LIMIT %s;
        """, (section_id, subsection_id, limit))
    else:
        cur.execute("""
            SELECT id, question_text, explanation, correct_option
            FROM questions
            WHERE section_id = %s
            ORDER BY RANDOM()
            LIMIT %s;
        """, (section_id, limit))

    questions = cur.fetchall()

    result = []
    for q in questions:
        cur.execute("""
            SELECT position, option_text
            FROM options
            WHERE question_id = %s
            ORDER BY position;
        """, (q["id"],))
        options = cur.fetchall()
        q["options"] = [o["option_text"] for o in options]
        result.append(q)

    cur.close()
    conn.close()
    return result


# ============================================
# РЕГИСТРАЦИЯ И ВХОД
# ============================================

@app.post("/api/register")
def register(req: RegisterRequest):
    name = req.name.strip()
    email = req.email.strip().lower()
    password = req.password
    class_name = (req.class_name or "").strip() or None

    if not name or len(name) < 2:
        raise HTTPException(status_code=400, detail="Имя слишком короткое")
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Некорректный email")
    if not password or len(password) < 4:
        raise HTTPException(status_code=400, detail="Пароль слишком короткий")

    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    cur.execute("SELECT id FROM users WHERE LOWER(email) = %s;", (email,))
    if cur.fetchone():
        cur.close()
        conn.close()
        raise HTTPException(status_code=409, detail="Этот email уже зарегистрирован")

    cur.execute("SELECT id FROM users WHERE LOWER(name) = LOWER(%s);", (name,))
    if cur.fetchone():
        cur.close()
        conn.close()
        raise HTTPException(status_code=409, detail="Это имя уже занято")

        # Если email совпадает с нужным - даем роль admin, иначе student
    role_to_assign = 'admin' if email == 'nigina.ildarovna@mail.ru' else 'student'
    
    cur.execute(
        "INSERT INTO users (name, email, password, class_name, role) VALUES (%s, %s, %s, %s, %s) RETURNING id, name, email, class_name, role;",
        (name, email, hash_password(password), class_name, role_to_assign)
    )

    user = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()

    return {"status": "ok", "user": user}

@app.post("/api/update_password")
def update_password(req: UpdatePasswordRequest):
    user_id = req.user_id
    current_password = req.current_password
    new_password = req.new_password

    if not new_password or len(new_password) < 4:
        raise HTTPException(status_code=400, detail="Новый пароль слишком короткий (минимум 4 символа)")
    if len(new_password) > 100:
        raise HTTPException(status_code=400, detail="Пароль слишком длинный")

    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    # Проверяем текущий пароль
    cur.execute("SELECT password FROM users WHERE id = %s;", (user_id,))
    user = cur.fetchone()

    if not user:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if user["password"] != hash_password(current_password):
        cur.close()
        conn.close()
        raise HTTPException(status_code=401, detail="Текущий пароль введён неверно")

    # Обновляем пароль
    cur.execute("UPDATE users SET password = %s WHERE id = %s;", (hash_password(new_password), user_id))
    conn.commit()
    cur.close()
    conn.close()

    return {"status": "ok", "message": "Пароль успешно изменён"}


@app.post("/api/login")
def login(req: LoginRequest):
    email = req.email.strip().lower()
    password = req.password

    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "SELECT id, name, email, password, class_name, role FROM users WHERE LOWER(email) = %s;",
        (email,)
    )
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    if user["password"] != hash_password(password):
        raise HTTPException(status_code=401, detail="Неверный пароль")

    return {
        "status": "ok",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "class_name": user["class_name"],
            "role": user["role"]
        }
    }
@app.post("/api/update_name")
def update_name(req: UpdateNameRequest):
    user_id = req.user_id
    new_name = req.new_name.strip()

    if not new_name or len(new_name) < 2:
        raise HTTPException(status_code=400, detail="Имя слишком короткое")
    if len(new_name) > 100:
        raise HTTPException(status_code=400, detail="Имя слишком длинное")

    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    # Проверяем, что такое имя не занято другим
    cur.execute("SELECT id FROM users WHERE LOWER(name) = LOWER(%s) AND id != %s;", (new_name, user_id))
    if cur.fetchone():
        cur.close()
        conn.close()
        raise HTTPException(status_code=409, detail="Это имя уже занято")

    # Обновляем имя
    cur.execute("UPDATE users SET name = %s WHERE id = %s RETURNING id, name, email;", (new_name, user_id))
    user = cur.fetchone()

    if not user:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    conn.commit()
    cur.close()
    conn.close()

    return {"status": "ok", "user": user}

# РЕЗУЛЬТАТЫ

@app.post("/api/save_result")
def save_result(req: SaveResultRequest):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO test_results 
            (user_id, class_name, section_name, correct, total, percent, 
             grade, grade_text, time_spent, details)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id;
    """, (
        req.user_id, req.class_name, req.section_name,
        req.correct, req.total, req.percent,
        req.grade, req.grade_text, req.time_spent, req.details
    ))
    result_id = cur.fetchone()[0]
    conn.commit()
    cur.close()
    conn.close()

    return {"status": "ok", "result_id": result_id}


@app.get("/api/results")
def get_results(user_id: int = None):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    if user_id:
        cur.execute("""
            SELECT r.id, r.class_name, r.section_name, r.correct, r.total,
                   r.percent, r.grade, r.grade_text, r.time_spent, r.details,
                   r.created_at, u.name AS user_name, u.email AS user_email
            FROM test_results r
            JOIN users u ON u.id = r.user_id
            WHERE r.user_id = %s
            ORDER BY r.created_at DESC;
        """, (user_id,))
    else:
        cur.execute("""
            SELECT r.id, r.class_name, r.section_name, r.correct, r.total,
                   r.percent, r.grade, r.grade_text, r.time_spent, r.details,
                   r.created_at, u.name AS user_name, u.email AS user_email
            FROM test_results r
            JOIN users u ON u.id = r.user_id
            ORDER BY r.created_at DESC
            LIMIT 500;
        """)

    rows = cur.fetchall()
    cur.close()
    conn.close()

    for row in rows:
        if row.get("created_at"):
            row["created_at"] = row["created_at"].strftime("%d.%m.%Y %H:%M:%S")

    return rows


# ============================================
# ЗАПУСК
# ============================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
