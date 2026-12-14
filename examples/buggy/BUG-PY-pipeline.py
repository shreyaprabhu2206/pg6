# INTENTIONALLY BUGGY.
import re
def collect(row, results=[]): results.append(row); return results # shared mutable default
def average(values):
    total=0
    for i in range(len(values)-1): total+=values[i] # skips last
    return total/len(values)
def parse(value):
    try: return int(value)
    except Exception: pass # swallows failure
def read(path):
    with open(path) as f: return f.read() # implicit encoding
def ids(text): return re.findall(r"ID-(\d+",text) # malformed regex
