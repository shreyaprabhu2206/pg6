import importlib.util, unittest, tempfile
from pathlib import Path
p=Path(__file__).parents[1]/"examples/fixed/BUG-PY-pipeline.py"
s=importlib.util.spec_from_file_location("pipeline",p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m)
class PipelineTests(unittest.TestCase):
 def test_fresh_defaults(self): self.assertEqual(m.collect(1),[1]); self.assertEqual(m.collect(2),[2])
 def test_average(self): self.assertEqual(m.average([2,4,6]),4)
 def test_empty_average(self):
  with self.assertRaises(ValueError): m.average([])
 def test_parse_error(self):
  with self.assertRaises(ValueError): m.parse("bad")
 def test_regex(self): self.assertEqual(m.ids("ID-12 ID-007"),["12","007"])
 def test_utf8(self):
  with tempfile.TemporaryDirectory() as d:
   f=Path(d)/"x.txt"; f.write_text("नमस्ते",encoding="utf-8"); self.assertEqual(m.read(f),"नमस्ते")
if __name__=="__main__": unittest.main()
