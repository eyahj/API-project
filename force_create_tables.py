import sqlite3
import os

db_path = os.path.join('backend', 'app', 'app.db')
print(f"Connecting to {db_path}...")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# 1. consultation_tariffs
cursor.execute('''
CREATE TABLE IF NOT EXISTS consultation_tariffs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doctor_type VARCHAR(50) NOT NULL UNIQUE,
    tarif_conventionnel FLOAT NOT NULL
)
''')

# 2. lettres_cles
cursor.execute('''
CREATE TABLE IF NOT EXISTS lettres_cles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    valeur_unitaire FLOAT NOT NULL
)
''')

# 3. actes_imagerie
cursor.execute('''
CREATE TABLE IF NOT EXISTS actes_imagerie (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code_acte VARCHAR(50) NOT NULL UNIQUE,
    designation TEXT NOT NULL,
    type VARCHAR(20),
    forfait_conventionnel FLOAT NOT NULL,
    accord_prealable BOOLEAN DEFAULT 0
)
''')

conn.commit()
conn.close()
print("✅ Tables created via SQLite3!")
