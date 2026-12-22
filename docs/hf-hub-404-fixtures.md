# A Hugging Face 404 is not yet a missing file

A downloader gets a 404. Its log says “weights missing.” The same message then appears for a typo in a revision and for a response with neither a Hub error code nor a specific SDK exception. That makes three different incidents look like one. A small offline test can prevent this before the diagnostic is wired into a real client.

## Test the evidence, not the wording

At the [pinned Hugging Face Hub revision](https://github.com/huggingface/huggingface_hub/blob/be0facfca4a5ef2237a728ae1a51cdfc7e623465/src/huggingface_hub/utils/_http.py#L879-L907), the HTTP helper maps `X-Error-Code` values `GatedRepo`, `RevisionNotFound` and `EntryNotFound` to three different exceptions. [The exception definitions](https://github.com/huggingface/huggingface_hub/blob/be0facfca4a5ef2237a728ae1a51cdfc7e623465/src/huggingface_hub/errors.py#L313-L463) also show that `GatedRepoError` subclasses `RepositoryNotFoundError`. In a real exception handler, catch the specific gated exception before its parent. The parent alone does not establish that a repo is gated or that it does not exist.

Save the following as `check_hub_diagnostic.py` and run `python3 check_hub_diagnostic.py`. The inputs are invented and normalized; there are no HTTP requests, installs, tokens or model downloads. The helper is a test oracle for your own incident labels, not a replacement for the Hub SDK. Pass it only normalized evidence from a response you already know belongs to the relevant Hub operation.

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Evidence:
    status: int
    hub_code: str = ""
    sdk_error: str = ""


CODES = {
    "GatedRepo": "gated_access",
    "RevisionNotFound": "unknown_revision",
    "EntryNotFound": "missing_remote_file",
}
ERRORS = {
    "GatedRepoError": "gated_access",
    "RevisionNotFoundError": "unknown_revision",
    "RemoteEntryNotFoundError": "missing_remote_file",
}


def label(evidence):
    if not 400 <= evidence.status < 500:
        return "outside_fixture_scope"
    signals = {
        value for value in (
            CODES.get(evidence.hub_code),
            ERRORS.get(evidence.sdk_error),
        ) if value is not None
    }
    if len(signals) > 1:
        return "conflicting_evidence"
    if signals:
        return signals.pop()
    return "opaque_404" if evidence.status == 404 else "unclassified_client_error"


fixtures = [
    (Evidence(403, "GatedRepo", "GatedRepoError"), "gated_access"),
    (Evidence(404, "RevisionNotFound"), "unknown_revision"),
    (Evidence(404, sdk_error="RemoteEntryNotFoundError"), "missing_remote_file"),
    (Evidence(404), "opaque_404"),
    (Evidence(404, "RepoNotFound", "RepositoryNotFoundError"), "opaque_404"),
    (Evidence(403), "unclassified_client_error"),
    (Evidence(404, "EntryNotFound", "RevisionNotFoundError"), "conflicting_evidence"),
    (Evidence(200, "GatedRepo"), "outside_fixture_scope"),
]
for evidence, expected in fixtures:
    assert label(evidence) == expected, (evidence, expected)
print(f"{len(fixtures)}/{len(fixtures)} synthetic diagnostics passed")
```

The last two fixtures are deliberately inconsistent. They check what your diagnostic does with bad inputs; they do not claim that the Hub sends those combinations. The fixture also does not model every Hub error or response.

## Give the reader one safe next check

| Evidence | Next check |
| --- | --- |
| Gated access | Check the publisher's access status through the normal Hub page. If approval is pending, stop there. |
| Unknown revision | Compare the exact requested tag, branch or commit with the publisher's revision list. Don't silently switch a pinned download to `main`. |
| Missing remote file | Compare the case-sensitive path with the file list at that revision. You're checking one path, not declaring that the model has no weights. |
| Opaque 404 | Keep the diagnosis unresolved. Check the repository, revision and file path separately before changing anything. |
| Conflicting evidence | Review how the diagnostic captured the error. Don't guess which cause won. |

The [repository diagnostic table](../DIAGNOSTICS.md) covers related failure classes. For a browser-side checklist, [AI Model Start’s guide to a model card that opens while its file link fails](https://aimodelstart.com/en/guides/hugging-face-model-card-opens-file-link-fails/) walks through the same checks without requiring this code.

*An AI assistant helped write and test this article. All results above are from synthetic fixtures; no Hub account, model or live download was tested.*
