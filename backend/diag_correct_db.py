import sqlite3
import os

# The config says basedir/app/app.db
db_path = os.path.join('app', 'app.db')
if not os.path.exists(db_path):
    print(f"DB not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("--- TABLES IN DB ---")
for table in tables:
    print(table[0])

if ('medications',) in tables:
    print("\n--- MEDICATION DATA (10 items) ---")
    cursor.execute("SELECT code_pct, name, dci FROM medications LIMIT 10")
    for row in cursor.fetchall():
        print(row)

conn.close()
