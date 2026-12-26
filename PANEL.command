#!/bin/sh
# Double-click in Finder to open the admin panel.
cd "$(dirname "$0")" && exec python3 tools/panel.py
