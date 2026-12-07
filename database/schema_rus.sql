CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO classes (name) VALUES
    ('5 класс'), ('6 класс'), ('7 класс'), ('8 класс'), ('9 класс')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    class_name VARCHAR(50),
    role VARCHAR(20) DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS test_results (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    class_name VARCHAR(50),
    section_name VARCHAR(200),
    correct INTEGER DEFAULT 0,
    total INTEGER DEFAULT 0,
    percent INTEGER DEFAULT 0,
    grade INTEGER DEFAULT 0,
    grade_text VARCHAR(50),
    time_spent VARCHAR(20),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);