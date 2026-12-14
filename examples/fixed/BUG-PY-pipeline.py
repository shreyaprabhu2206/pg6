import re
from pathlib import Path
PATTERN=re.compile(r"ID-(\d+)")
def collect(row, results=None):
    if results is None: results=[]
    results.append(row); return results
def average(values):
    if not values: raise ValueError("values cannot be empty")
    return sum(values)/len(values)
def parse(value): return int(value)
def read(path):
    with open(path,encoding="utf-8") as f: return f.read()
def ids(text): return PATTERN.findall(text)
