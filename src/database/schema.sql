
-- ============================================================
-- ARBA MINCH UNIVERSITY CAFETERIA MANAGEMENT SYSTEM
-- DATABASE: PostgreSQL
-- TOTAL TABLES: 11
-- ============================================================

-- 1. CREATE DATABASE
CREATE DATABASE amu_cafeteria;

-- Connect to amu_cafeteria before executing the remaining script.


-- ============================================================
-- 2. USERS TABLE
-- ============================================================

CREATE TABLE app_user (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (
        role IN ('ADMIN', 'STUDENT', 'CHECKER', 'STORE_KEEPER')
    ),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);


-- ============================================================
-- 3. STAFF PROFILE TABLE
-- ============================================================

CREATE TABLE staff_profile (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,

    FOREIGN KEY (user_id)
        REFERENCES app_user(id)
        ON DELETE CASCADE
);


-- ============================================================
-- 4. STUDENT TABLE
-- Photo stores the relative path of the uploaded image.
-- Actual image files are stored in Django media/students/.
-- Photo is nullable until an actual image is uploaded.
-- ============================================================

CREATE TABLE student (
    id BIGSERIAL PRIMARY KEY,
    student_id VARCHAR(40) UNIQUE NOT NULL,
    user_id BIGINT UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    department VARCHAR(150),
    year_of_study SMALLINT,
    photo VARCHAR(500) NULL,

    FOREIGN KEY (user_id)
        REFERENCES app_user(id)
        ON DELETE CASCADE,

    CHECK (year_of_study IS NULL OR year_of_study > 0)
);


-- ============================================================
-- 5. SEMESTER TABLE
-- ============================================================

CREATE TABLE semester (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    registration_opens TIMESTAMP NOT NULL,
    registration_closes TIMESTAMP NOT NULL,

    CHECK (end_date >= start_date),
    CHECK (registration_closes > registration_opens)
);


-- ============================================================
-- 6. REGISTRATION TABLE
-- ============================================================

CREATE TABLE registration (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    semester_id BIGINT NOT NULL,
    registration_type VARCHAR(10) NOT NULL
        CHECK (registration_type IN ('CAFE', 'NON_CAFE')),
    registration_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (student_id)
        REFERENCES student(id),

    FOREIGN KEY (semester_id)
        REFERENCES semester(id),

    CONSTRAINT unique_student_semester
        UNIQUE (student_id, semester_id)
);


-- ============================================================
-- 7. MEAL TYPE TABLE
-- ============================================================

CREATE TABLE meal_type (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(60) UNIQUE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    CHECK (end_time > start_time)
);


-- ============================================================
-- 8. WEEKLY MENU TABLE
-- ============================================================

CREATE TABLE weekly_menu (
    id BIGSERIAL PRIMARY KEY,
    weekday SMALLINT NOT NULL
        CHECK (weekday BETWEEN 0 AND 6),
    meal_type_id BIGINT NOT NULL,
    food VARCHAR(200) NOT NULL,

    FOREIGN KEY (meal_type_id)
        REFERENCES meal_type(id),

    CONSTRAINT unique_weekday_meal
        UNIQUE (weekday, meal_type_id)
);


-- ============================================================
-- 9. MENU CHANGE TABLE
-- ============================================================

CREATE TABLE menu_change (
    id BIGSERIAL PRIMARY KEY,
    menu_date DATE NOT NULL,
    meal_type_id BIGINT NOT NULL,
    temporary_food VARCHAR(200) NOT NULL,

    FOREIGN KEY (meal_type_id)
        REFERENCES meal_type(id),

    CONSTRAINT unique_date_meal
        UNIQUE (menu_date, meal_type_id)
);


-- ============================================================
-- 10. MEAL RECORD TABLE
-- ============================================================

CREATE TABLE meal_record (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    service_date DATE NOT NULL,
    meal_type_id BIGINT NOT NULL,
    served_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approved_by BIGINT NOT NULL,

    FOREIGN KEY (student_id)
        REFERENCES student(id),

    FOREIGN KEY (meal_type_id)
        REFERENCES meal_type(id),

    FOREIGN KEY (approved_by)
        REFERENCES app_user(id),

    CONSTRAINT unique_student_date_meal
        UNIQUE (student_id, service_date, meal_type_id)
);


-- ============================================================
-- 11. STOCK ITEM TABLE
-- ============================================================

CREATE TABLE stock_item (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL,
    unit VARCHAR(40) NOT NULL,
    low_stock_level NUMERIC(12,2) NOT NULL DEFAULT 0,

    CHECK (low_stock_level >= 0)
);


-- ============================================================
-- 12. STOCK TRANSACTION TABLE
-- ============================================================

CREATE TABLE stock_transaction (
    id BIGSERIAL PRIMARY KEY,
    item_id BIGINT NOT NULL,
    transaction_type VARCHAR(10) NOT NULL
        CHECK (transaction_type IN ('RECEIVED', 'ISSUED')),
    quantity NUMERIC(12,2) NOT NULL,
    transaction_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recorded_by BIGINT NOT NULL,

    FOREIGN KEY (item_id)
        REFERENCES stock_item(id),

    FOREIGN KEY (recorded_by)
        REFERENCES app_user(id),

    CHECK (quantity > 0)
);


-- ============================================================
-- 13. INSERT DEMO STUDENT USER ACCOUNTS
-- Password '!' represents an unusable password.
-- Set passwords securely through Django before login.
-- ============================================================

INSERT INTO app_user (username, password_hash, role)
VALUES
('NSR/809/17', '!', 'STUDENT'),
('NSR/2020/17', '!', 'STUDENT'),
('N/1966/17', '!', 'STUDENT'),
('NSR/1788/17', '!', 'STUDENT'),
('NSR/464/17', '!', 'STUDENT'),
('NSR/936/17', '!', 'STUDENT'),
('NSR/1559/17', '!', 'STUDENT'),
('NSR/588/17', '!', 'STUDENT'),
('NSR/572/17', '!', 'STUDENT');


-- ============================================================
-- 14. INSERT DEMO STUDENT PROFILES
-- The image files must be uploaded later through Django.
-- ============================================================

INSERT INTO student (
    student_id,
    user_id,
    name,
    department,
    year_of_study,
    photo
)
SELECT
    data.student_id,
    u.id,
    data.name,
    NULL,
    NULL,
    NULL
FROM (
    VALUES
    ('NSR/809/17', 'HaileMariam Melese'),
    ('NSR/2020/17', 'Rekik Chamo'),
    ('N/1966/17', 'Dagim Ephrem'),
    ('NSR/1788/17', 'Yared Wondewossen'),
    ('NSR/464/17', 'Dagimawi Tesfaye'),
    ('NSR/936/17', 'Kaleab Wosinachew'),
    ('NSR/1559/17', 'Sisay Wolde'),
    ('NSR/588/17', 'Elham Hussen'),
    ('NSR/572/17', 'Ejargachew Getachew')
) AS data(student_id, name)

JOIN app_user u
    ON u.username = data.student_id;


-- ============================================================
-- 15. CREATE INDEXES
-- ============================================================

CREATE INDEX idx_meal_record_date
ON meal_record(service_date, meal_type_id);

CREATE INDEX idx_stock_transaction_item
ON stock_transaction(item_id, transaction_date);

CREATE INDEX idx_registration_semester
ON registration(semester_id, registration_type);


-- ============================================================
-- 16. VERIFICATION QUERIES
-- ============================================================

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;


SELECT
    s.student_id,
    s.name,
    s.department,
    s.year_of_study,
    s.photo,
    u.username,
    u.role
FROM student s
JOIN app_user u
    ON s.user_id = u.id
ORDER BY s.id;


SELECT COUNT(*) AS total_students
FROM student;


SELECT
    id,
    username,
    role,
    is_active
FROM app_user
ORDER BY id;


-- ============================================================
-- END OF AMU CAFETERIA DATABASE SCRIPT
-- ============================================================
