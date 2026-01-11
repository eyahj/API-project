import sqlite3
conn = sqlite3.connect('app.db')
cursor = conn.cursor()
cursor.execute("SELECT code_pct, name, dci FROM medications LIMIT 10")
rows = cursor.fetchall()
print("--- RAW DB DATA ---")
for row in rows:
    print(row)
print("--- END RAW DATA ---")
conn.close()
