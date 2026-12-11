-- =========================================
-- ALEXA DASHBOARD DATABASE SCHEMA
-- =========================================

-- CATATAN:
-- Jalankan menggunakan database administrator.
-- Database alexa_test_db harus sudah dibuat.

-- 1. CREATE APPLICATION ROLE
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = 'alexa_app'
    ) THEN
        CREATE ROLE alexa_app
        WITH LOGIN
        NOSUPERUSER
        NOBYPASSRLS
        NOCREATEDB
        NOCREATEROLE
        NOINHERIT;
    END IF;
END
$$;

GRANT CONNECT ON DATABASE alexa_test_db TO alexa_app;

-- Atur password role sesuai DB_PASSWORD di file .env
-- Jalankan perintah berikut secara terpisah:
-- ALTER ROLE alexa_app WITH PASSWORD 'your_database_password';

-- 2. CREATE TABLES
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE kantor (
    id SERIAL PRIMARY KEY,
    nama_kantor VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE data_dashboard (
    id SERIAL PRIMARY KEY,
    kantor_id INTEGER NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    jumlah INTEGER NOT NULL DEFAULT 0,
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_data_kantor
        FOREIGN KEY (kantor_id)
        REFERENCES kantor(id)
);

CREATE TABLE hak_akses (
    id SERIAL PRIMARY KEY,
    nama_fitur VARCHAR(100) UNIQUE NOT NULL,
    deskripsi TEXT
);

CREATE TABLE akses_user (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    hak_akses_id INTEGER NOT NULL,

    CONSTRAINT fk_akses_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_hak_akses
        FOREIGN KEY (hak_akses_id)
        REFERENCES hak_akses(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_user_akses
        UNIQUE (user_id, hak_akses_id)
);

CREATE TABLE kantor_user (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    kantor_id INTEGER NOT NULL,

    CONSTRAINT fk_kantor_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_kantor
        FOREIGN KEY (kantor_id)
        REFERENCES kantor(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_user_kantor
        UNIQUE (user_id, kantor_id)
);

-- 3. INDEXES
CREATE INDEX idx_akses_user_user_id
ON akses_user(user_id);

CREATE INDEX idx_kantor_user_user_id
ON kantor_user(user_id);

CREATE INDEX idx_kantor_user_kantor_id
ON kantor_user(kantor_id);

CREATE INDEX idx_data_dashboard_kantor_id
ON data_dashboard(kantor_id);

-- 4. DATABASE PRIVILEGES
GRANT USAGE ON SCHEMA public TO alexa_app;

GRANT SELECT, INSERT, UPDATE, DELETE
ON users, akses_user, kantor_user
TO alexa_app;

GRANT SELECT, INSERT
ON kantor, hak_akses
TO alexa_app;

GRANT SELECT
ON data_dashboard
TO alexa_app;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO alexa_app;

-- 5. ROW LEVEL SECURITY
ALTER TABLE data_dashboard
ENABLE ROW LEVEL SECURITY;

ALTER TABLE data_dashboard
FORCE ROW LEVEL SECURITY;

CREATE POLICY akses_dashboard_sesuai_kantor
ON data_dashboard
FOR SELECT
TO alexa_app
USING (
    EXISTS (
        SELECT 1
        FROM kantor_user ku
        WHERE ku.user_id =
            NULLIF(
                current_setting('app.user_id', true),
                ''
            )::INTEGER
        AND ku.kantor_id = data_dashboard.kantor_id
    )
);
