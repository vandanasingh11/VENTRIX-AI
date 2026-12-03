import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.db.session import engine
from sqlalchemy import text

def main():
    print("=" * 60)
    print("VENTRIX AI — DATABASE DIAGNOSTIC & VERIFICATION")
    print("=" * 60)
    
    with engine.connect() as conn:
        # Check SQLite connectivity
        one = conn.execute(text("SELECT 1;")).scalar()
        fk = conn.execute(text("PRAGMA foreign_keys;")).scalar()
        jm = conn.execute(text("PRAGMA journal_mode;")).scalar()
        
        print(f"Connection Status:       {'CONNECTED & OPERATIONAL' if one == 1 else 'FAILED'}")
        print(f"Database Engine:         {engine.name.upper()} (SQLite)")
        print(f"Database URL:            {engine.url}")
        print(f"Foreign Keys:            {'ENFORCED (PRAGMA foreign_keys=1)' if fk == 1 else 'DISABLED'}")
        print(f"Journal Mode:            {jm.upper()} (Write-Ahead Logging)")
        
        # Get tables
        tables_res = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;")).fetchall()
        tables = [r[0] for r in tables_res]
        print(f"\nTotal Schema Tables ({len(tables)}):")
        for i, tbl in enumerate(tables, 1):
            cnt = conn.execute(text(f"SELECT COUNT(*) FROM {tbl};")).scalar()
            print(f"  {i:>2}. {tbl:<32} : {cnt:>4} records")
                
    print("=" * 60)

if __name__ == "__main__":
    main()
