# Release notes · v5.0

## Highlights

- Preserves the v4.2 interaction history and baseline.
- Includes the Task 05A whitespace-preservation and Task 05B custom-instruction assembly fixes in the baseline entry.
- Adds a Prompt D integrated candidate page and a separate v5.0 demo entry with strict SSE completion checks.
- Publishes Prompt A/B/C/D source files and prompt hashes.
- Adds public experiment-status and security documentation.
- Adds self-contained offline smoke tests that do not require private datasets or API credentials.
- Rejects malformed, incomplete, truncated, or non-stop SSE responses in the v5.0 demo entry while preserving the original text.

## Evidence boundaries

- The 10-person usability study is directional evidence only.
- Prompt A/B/C has 150 real model records, but the final score adjudication is not published here.
- Prompt D offline tests validate application behavior, not model quality.
- The B/D run is locally reported as `Completed: 60`; raw records are not included and no B/D winner is claimed.

## Security

No API keys, raw response JSONL, blind mappings, raw rating sheets, or private annotations are included in this release package.
