#!/usr/bin/env python3
"""Python client for the Darija translation REST service.

Usage:
  pip install requests
  python translate_client.py "Hello, how are you?" --source en
  python translate_client.py -i            # interactive mode
"""
import argparse
import os
import sys
import requests
URL = os.getenv("TRANSLATOR_URL", "http://localhost:8080/api/translate")
AUTH = (os.getenv("TRANSLATOR_USER", "admin"), os.getenv("TRANSLATOR_PASS", "changeme"))


def translate(text: str, source: str = "auto", script: str = "arabic") -> str:
    r = requests.post(URL, json={"text": text, "source": source, "script": script}, auth=AUTH, timeout=60)
    if r.status_code == 401:
        sys.exit("Authentication failed (check TRANSLATOR_USER / TRANSLATOR_PASS)")
    r.raise_for_status()
    return r.json()["translation"]


def main() -> None:
    p = argparse.ArgumentParser(description="Translate text to Moroccan Darija")
    p.add_argument("text", nargs="?", help="text to translate")
    p.add_argument("--source", default="auto", help="source language code (en, fr, …)")
    p.add_argument("--script", choices=["arabic", "latin"], default="arabic")
    p.add_argument("-i", "--interactive", action="store_true")
    a = p.parse_args()

    if a.interactive:
        while (line := input("> ").strip()):
            print(translate(line, a.source, a.script))
    elif a.text:
        print(translate(a.text, a.source, a.script))
    else:
        p.error("provide a text or use -i")


if __name__ == "__main__":
    main()
