import sqlite3

def init_db():
  conn = sqlite3.connect("stamp_rally.db")
  cursor = conn.cursor()
    
  # Справочник доступных штампов (5 карточек на твоём столе)
  cursor.execute("""
    CREATE TABLE IF NOT EXISTS spots (
        slug TEXT PRIMARY KEY,
        name_ja TEXT NOT NULL,
        stamp_image TEXT NOT NULL
    )
  """)
    
  # Паспорт пользователя (полученные штампы и истории)
  cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_passport (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        spot_slug TEXT NOT NULL,
        language TEXT NOT NULL,
        title TEXT NOT NULL,
        hidden_episode TEXT NOT NULL,
        stamped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (spot_slug) REFERENCES spots(slug)
    )
  """)
    
  conn.commit()
  conn.close()

if __name__ == "__main__":
  init_db()
  print("База stamp_rally.db готова.")