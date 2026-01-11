import sqlite3
conn = sqlite3.connect('app.db')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("--- TABLES IN DB ---")
for table in tables:
    print(table[0])
print("--- END TABLES ---")
conn.close()
