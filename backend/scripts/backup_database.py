import sqlite3
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

# Base backend directory
backend_dir = Path(__file__).resolve().parent.parent
data_dir = backend_dir / "data"
db_path = data_dir / "ventrix_ai.db"
backups_dir = data_dir / "backups"
backups_dir.mkdir(parents=True, exist_ok=True)


def backup_database():
    """
    Performs a non-blocking, online SQLite backup using Python's sqlite3 backup API.
    Verifies PRAGMA integrity_check before completing.
    """
    if not db_path.exists():
        print(f"Error: Database file not found at {db_path}")
        sys.exit(1)

    print(f"Starting online backup of {db_path.name}...")
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    backup_file = backups_dir / f"ventrix_ai_backup_{timestamp}.db"

    # Step 1: Connect to source and destination
    source_conn = sqlite3.connect(str(db_path))
    dest_conn = sqlite3.connect(str(backup_file))

    try:
        # Step 2: Use SQLite online backup API
        with dest_conn:
            source_conn.backup(dest_conn, pages=100)
        print(f"Backup written successfully to: {backup_file.name}")

        # Step 3: Run SQLite PRAGMA integrity_check on the backup file
        dest_cursor = dest_conn.cursor()
        dest_cursor.execute("PRAGMA integrity_check;")
        check_result = dest_cursor.fetchone()[0]
        dest_cursor.close()

        if check_result == "ok":
            print("Integrity check: OK (Database backup verified and sound).")
        else:
            print(f"WARNING: Integrity check failed: {check_result}")

        size_kb = backup_file.stat().st_size / 1024
        print(f"Backup size: {size_kb:.2f} KB")

    finally:
        source_conn.close()
        dest_conn.close()


if __name__ == "__main__":
    backup_database()
