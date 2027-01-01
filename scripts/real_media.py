"""Old name of fetch_archival_media.py, kept because the scheduled task for the automatic Shorts still uses it. Same options."""
import sys
from fetch_archival_media import main

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); main()
