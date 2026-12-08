# Public engineering example

A standalone, synthetic demonstration of a small request lifecycle. It validates input, checks an illustrative capability policy, and returns a preview rather than performing an action.

This sample was written for the public portfolio and is not EGYPTROL AI production code. It uses no external AI service, company data, API keys, or internal endpoints. The caller-supplied role is a demonstration simplification, not production authentication.

Run from the repository root:

```bash
cd examples
python request_pipeline.py
python -m unittest -v
```

The tests cover allowed access, denied access, unknown roles, and empty input. Production authorization would require trusted identity, server-side policy enforcement, appropriate logging, and other controls outside this scope.
