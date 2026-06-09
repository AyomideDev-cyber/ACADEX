"""
Smart School Portal - Complete Source Code Generator
This script generates all necessary source files for the project.
"""

import os
import json
from pathlib import Path

# Define the project structure
PROJECT_STRUCTURE = {
    "src": {
        "types": {},
        "config": {},
        "utils": {},
        "services": {},
        "stores": {},
        "hooks": {},
        "components": {
            "common": {},
            "auth": {},
            "dashboard": {},
            "students": {},
            "lecturers": {},
            "courses": {},
            "results": {},
            "attendance": {},
            "notifications": {},
            "payments": {},
            "admin": {},
        },
        "pages": {
            "auth": {},
            "dashboard": {},
            "student": {},
            "lecturer": {},
            "admin": {},
        },
    }
}

def create_directory_structure(base_path, structure):
    """Create the directory structure"""
    for key, value in structure.items():
        dir_path = os.path.join(base_path, key)
        os.makedirs(dir_path, exist_ok=True)
        if isinstance(value, dict):
            create_directory_structure(dir_path, value)

def main():
    base_path = os.getcwd()
    src_path = os.path.join(base_path, "src")
    
    print("Creating directory structure...")
    create_directory_structure(src_path, PROJECT_STRUCTURE["src"])
    print("✅ Directory structure created successfully!")
    
    print("\n📁 Project structure:")
    for root, dirs, files in os.walk(src_path):
        level = root.replace(src_path, '').count(os.sep)
        indent = ' ' * 2 * level
        print(f'{indent}{os.path.basename(root)}/')

if __name__ == "__main__":
    main()
