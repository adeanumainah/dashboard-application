-- =========================================
-- ALEXA DASHBOARD - DATABASE SEED
-- =========================================

BEGIN;

-- 1. DATA KANTOR
INSERT INTO kantor (nama_kantor)
VALUES
    ('Jakarta'),
    ('Surabaya')
ON CONFLICT (nama_kantor) DO NOTHING;


-- 2. DATA HAK AKSES
INSERT INTO hak_akses (nama_fitur, deskripsi)
VALUES
    ('dashboard_chart', 'Akses grafik dashboard'),
    ('dashboard_table', 'Akses tabel transaksi dashboard'),
    ('component_library', 'Akses component library'),
    ('user_management', 'Akses pengelolaan user')
ON CONFLICT (nama_fitur) DO NOTHING;

-- 3. DATA USERS
INSERT INTO users (username, password_hash, full_name)
VALUES
    ('superadmin', '$argon2id$v=19$m=65536,t=3,p=4$OZgJZPJnBdNKjEFAUjjgxw$sXllBKqWbTQIevJL7bOIa2GVdAPNQrugdF0x8E8cBrw', 'Super Admin'),
    ('user2', '$argon2id$v=19$m=65536,t=3,p=4$T/ZWc7wnG7OlA6JHtAxvRg$e2NL6LTVC56xqhphMBPHNvX3gYxzXyMbrAmjREW70g4', 'User Jakarta'),
    ('user3', '$argon2id$v=19$m=65536,t=3,p=4$tzTNYFTdMj6YkwmZ+fffnw$Xcmg/Z7g6irJQ0GBONPXCNF98gD58c7low2kIgTzvNU', 'User Surabaya'),
    ('user4', '$argon2id$v=19$m=65536,t=3,p=4$OSomEupS4R1Cm6onURGmog$tcVHYVIk0YyG6rOAMCIhOYZyM3W+tR7KkFrGEeiIIfU', 'User Dashboard')
ON CONFLICT (username) DO NOTHING;


-- 4. RELASI USER DENGAN HAK AKSES
INSERT INTO akses_user (user_id, hak_akses_id)
SELECT u.id, h.id
FROM (
    VALUES
        ('superadmin', 'dashboard_chart'),
        ('superadmin', 'dashboard_table'),
        ('superadmin', 'component_library'),
        ('superadmin', 'user_management'),

        ('user2', 'dashboard_chart'),

        ('user3', 'dashboard_table'),

        ('user4', 'dashboard_chart'),
        ('user4', 'dashboard_table'),
        ('user4', 'component_library')
) AS permissions(username, nama_fitur)
JOIN users u
    ON u.username = permissions.username
JOIN hak_akses h
    ON h.nama_fitur = permissions.nama_fitur
ON CONFLICT (user_id, hak_akses_id) DO NOTHING;


-- 5. RELASI USER DENGAN KANTOR
INSERT INTO kantor_user (user_id, kantor_id)
SELECT u.id, k.id
FROM (
    VALUES
        ('superadmin', 'Jakarta'),
        ('superadmin', 'Surabaya'),

        ('user2', 'Jakarta'),

        ('user3', 'Surabaya'),

        ('user4', 'Jakarta'),
        ('user4', 'Surabaya')
) AS office_access(username, nama_kantor)
JOIN users u
    ON u.username = office_access.username
JOIN kantor k
    ON k.nama_kantor = office_access.nama_kantor
ON CONFLICT (user_id, kantor_id) DO NOTHING;


-- 6. DATA DUMMY DASHBOARD
INSERT INTO data_dashboard (kantor_id, kategori, jumlah, tanggal)
SELECT
    k.id,
    d.kategori,
    d.jumlah,
    d.tanggal
FROM (
    VALUES
        ('Jakarta', 'Penjualan', 150, DATE '2026-12-01'),
        ('Jakarta', 'Pembelian', 80, DATE '2026-12-02'),
        ('Jakarta', 'Penjualan', 175, DATE '2026-12-03'),

        ('Surabaya', 'Penjualan', 120, DATE '2026-12-01'),
        ('Surabaya', 'Pembelian', 60, DATE '2026-12-02'),
        ('Surabaya', 'Penjualan', 140, DATE '2026-12-03')
) AS d(nama_kantor, kategori, jumlah, tanggal)
JOIN kantor k
    ON k.nama_kantor = d.nama_kantor
WHERE NOT EXISTS (
    SELECT 1
    FROM data_dashboard existing
    WHERE existing.kantor_id = k.id
      AND existing.kategori = d.kategori
      AND existing.jumlah = d.jumlah
      AND existing.tanggal = d.tanggal
);

COMMIT;