#!/usr/bin/env python3
"""Self-tests for tools/check_maths.py.  Run: python3 tests/check_maths.test.py"""
import contextlib
import io
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_maths as cm  # noqa: E402

FIX = os.path.join(HERE, "fixtures", "check_maths")


def run(checks):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = cm.main(["--root", FIX, "--checks", os.path.join(FIX, checks), "-v"])
    return code, buf.getvalue()


class CheckMathsTest(unittest.TestCase):
    def test_passing_fixture(self):
        code, out = run("pass")
        self.assertEqual(code, 0, out)
        self.assertIn("6 checks", out)

    def test_failing_fixture_reports_every_failure(self):
        code, out = run("fail")
        self.assertEqual(code, 1)
        self.assertIn("7 checks", out)
        self.assertIn("7 failed", out)
        for msg in ("value mismatch", "expected text '4' not found", "forbidden text '4.5 times'",
                    "not allowed", "page not found", "unknown key(s) forbids", "add `fmt` or `tol`"):
            self.assertIn(msg, out)

    def test_number_boundaries(self):
        page = (cm.normalise("In 1925 we sold 3.92 kg and 1,124,143 items"), "")
        self.assertFalse(cm.find("92", page))
        self.assertFalse(cm.find("124,143", page))
        self.assertTrue(cm.find("1925", page))
        self.assertTrue(cm.find("3.92 kg", page))

    def test_safe_eval_blocks_builtins(self):
        for bad in ("open('x')", "().__class__", "__import__('os')", "eval('1')"):
            with self.assertRaises(Exception):
                cm.safe_eval(bad)
        self.assertEqual(cm.safe_eval("sum(x*x for x in range(4))"), 14)

    def test_repository_checks_load(self):
        # every real check file must at least parse as a list of mappings
        checks = os.path.join(HERE, "..", "data", "maths_checks")
        for f, item, err in cm.load_checks(checks):
            self.assertIsNone(err, f)


if __name__ == "__main__":
    unittest.main(verbosity=1)
