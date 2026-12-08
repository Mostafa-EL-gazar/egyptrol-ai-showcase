"""Independent, synthetic example of policy-aware request handling.

This is not EGYPTROL AI production code and connects to no external service.
The role is synthetic input for a demonstration; real systems must derive it
from authenticated identity and enforce authorization on the server.
"""
from dataclasses import dataclass

@dataclass(frozen=True)
class Request:
    role: str
    capability: str
    prompt: str

POLICY = {
    "employee": {"chat", "document"},
    "administrator": {"chat", "document", "report"},
}

def process(request: Request) -> dict:
    if not request.prompt.strip():
        return {"status": "invalid_request"}
    allowed = POLICY.get(request.role, set())
    if request.capability not in allowed:
        return {"status": "denied"}
    return {
        "status": "ready_for_review",
        "capability": request.capability,
        "output": "Synthetic preview",
    }

if __name__ == "__main__":
    print(process(Request("employee", "document", "Summarize a fictional brief")))
    print(process(Request("employee", "report", "Create a restricted report")))
