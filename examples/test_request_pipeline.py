import unittest
from request_pipeline import Request, process

class PipelineTests(unittest.TestCase):
    def test_allowed(self):
        self.assertEqual(process(Request("employee", "document", "Demo"))["status"], "ready_for_review")

    def test_restricted(self):
        self.assertEqual(process(Request("employee", "report", "Demo"))["status"], "denied")

    def test_unknown_role(self):
        self.assertEqual(process(Request("unknown", "chat", "Demo"))["status"], "denied")

    def test_empty_input(self):
        self.assertEqual(process(Request("administrator", "report", " "))["status"], "invalid_request")

if __name__ == "__main__":
    unittest.main()
