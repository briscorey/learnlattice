"""data/criteria_examples.yaml, the answers on /assessment/examples/. Run: python3 tests/criteria_examples.test.py
Every criterion has three answers with reasons, the task it comes from exists, and the numbers in the answers are worked out again here."""
import os, unittest, yaml
from itertools import permutations
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = yaml.safe_load(open(os.path.join(ROOT, "data", "criteria_examples.yaml"), encoding="utf-8"))
F = D["featured"]


def exists(slug):
    return os.path.isfile(os.path.join(ROOT, "content", "resources", slug + ".md"))


class Examples(unittest.TestCase):
    def test_every_criterion_is_complete(self):
        self.assertEqual(sorted(F), sorted("%s-%s" % (s, c) for s in ("math", "science") for c in "abcd"))
        for k, f in F.items():
            self.assertTrue(exists(f["from"]), f["from"])
            self.assertEqual(len(f["answers"]), 3, k)
            for i, a in enumerate(f["answers"]):
                self.assertTrue(a["text"] and a["why"], k)
                self.assertEqual("climb" in a, i < 2, "%s: only the first two answers say how to go up" % k)
                self.assertLessEqual(len(a["text"].split()), 90, "%s: keep the answers short" % k)

    def test_exceptions_name_real_tasks(self):
        for slug, keys in D["only"].items():
            self.assertTrue(exists(slug), slug)
            self.assertTrue(set(keys) <= set(F), slug)

    def test_the_numbers(self):
        socks = [a[0] == b[0] for a, b in permutations(["b1", "b2", "b3", "w1", "w2", "w3"], 2)]
        for key, answer, value in (
                ("math-a", 1, "£%.0f" % (480 * .75 * 1.1)), ("math-a", 1, "£%.0f" % (480 * .85)), ("math-a", 2, "%.1f%%" % (100 * (1 - .75 * 1.1))),
                ("math-b", 0, str(2 * 25 + 2)), ("math-b", 1, "2 × 10 + 2 = %d" % (2 * 10 + 2)), ("math-c", 0, "%d/%d" % (sum(socks), len(socks))),
                ("math-d", 0, "£%d" % (150 * 4)), ("math-d", 1, "%.0f%%" % (1400 / 70)), ("math-d", 1, "£%.0f" % (.2 * 600)), ("math-d", 2, "%.0f%%" % (18000 / 600)), ("math-d", 2, "%.0f wrong" % (.3 * 70)),
                ("science-c", 2, {6: "six"}[round(6.0 / 1.0)] + " times")):
            self.assertIn(value, F[key]["answers"][answer]["text"], key)


if __name__ == "__main__":
    unittest.main()
