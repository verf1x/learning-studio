"""Run with python -B test_audit.py. All notes stay in a temporary directory."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from audit import audit


class LibrarianTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = "01 Projects/Test"
        self.note(self.project + "/Progress.md", "area: test")

    def write(self, name, text):
        p = self.root/name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")

    def note(self, name, frontmatter):
        self.write(name, "---\n" + frontmatter + "\n---\n")

    def snapshot(self):
        return {p: (p.stat().st_mtime_ns, p.read_bytes())
                for p in self.root.rglob("*") if p.is_file()}

    def test_scoped_audit_is_read_only(self):
        self.write("00 Inbox/raw.md", "Inbox")
        self.write("99 System/Templates/Bad.md", "---\n[")
        self.write(".trash/old.md", "---\n[")
        self.write(self.project + "/one.md", "identical " * 20)
        self.write(self.project + "/two.md", "identical " * 20)
        self.write(self.project + "/old.html", '<a href="Lesson%203.md">Go</a>')
        self.note(self.project + "/bad.md", "tags: [")
        self.write(self.project + "/broken.base", "views: 1")
        before = self.snapshot()
        result = audit(self.root, self.project, False)
        self.assertEqual(result["counts"], {"asset":1,"same_text":1,"yaml":2})
        self.assertEqual(result["inbox"], [])
        self.assertEqual(audit(self.root, ".", False)["inbox"], ["00 Inbox/raw.md"])
        self.assertEqual(before, self.snapshot())
        self.write(self.project + "/Lesson 3.md", "Correct target")
        self.assertNotIn("asset", audit(self.root, ".", False)["counts"])

    def test_learning_evidence(self):
        self.note(self.project + "/skill.md", "type: skill\narea: test\ntopics: []\n"
                  "mastery: 4\nevidence: []\nlast_review: 2026-03-10\nnext_review: 2026-03-01")
        self.note(self.project + "/attempt.md", "type: session\narea: test\ntopics: []\n"
                  "hints: 1\nindependent: true")
        self.note(self.project + "/lesson.md","type: lesson\narea: test\ntopics: []\nprogress: done")
        self.assertEqual(audit(self.root, ".", False)["counts"],
                         {"evidence":1,"review":1,"attempt":1})

    def test_guardrails(self):
        for scope in ("..", ".trash", "missing"):
            with self.assertRaises(ValueError):
                audit(self.root, scope, False)
        with patch("audit.live_index", side_effect=ValueError("Wrong vault")):
            self.assertIn("не проверены", audit(self.root, ".")["index"])
        with patch("audit.live_index", return_value=[
            ["unresolved",self.project+"/Progress.md","Lost"],
            ["heading","Elsewhere.md","Title"]]):
            self.assertEqual(audit(self.root,self.project)["counts"], {"unresolved":1})


if __name__ == "__main__":
    unittest.main()
