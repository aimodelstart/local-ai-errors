# Local AI Errors

A compact, local triage table for common model-loading and workflow failures. Start with the exact error wording or exception class. Each entry distinguishes a first observation, one reversible next check, and what the message does not tell you.

## Start here

```sh
node cli.mjs --list
node cli.mjs --lookup LLA-01
node cli.mjs --match "IMPORT FAILED"
node --test
```

Requires Node.js 20 or later. No installation, dependencies, account, upload, browser extension, network requests or subprocesses are needed to run the CLI. Read the [diagnostic table](DIAGNOSTICS.md) or use the structured [errors.json](errors.json). The `--match` command uses fixed substrings in sequence, not pattern execution. It is a hint: confirm the tool, version and primary source before acting. Do not pass full logs, credentials or private data. Even arguments that are not echoed may appear in shell history or a process list. Use IDs if an error contains sensitive text. Angle-bracket placeholders are illustrative; do not enter them as literal paths.

## How it fits alongside official support

| Official resource | Best used for | This dataset adds |
| --- | --- | --- |
| [Ollama troubleshooting](https://docs.ollama.com/troubleshooting) | Finding runtime logs and understanding platform-specific issues. | A narrow split between missing tags and a context-size error, with first checks that do not change the install. |
| [Hugging Face Hub Python utilities](https://huggingface.co/docs/huggingface_hub/v2.8.0/package_reference/utilities) | API error definitions and library behavior. | Separate next checks for a gated repo, wrong revision and missing remote file. |
| [ComfyUI custom node documentation](https://docs.comfy.org/installation/install_custom_node) | Installing and managing supported custom nodes. | A quick way to distinguish a failed import, an invalid dropdown value and a missing internal node type. |
| [llama.cpp model documentation](https://github.com/ggml-org/llama.cpp/blob/18e1bd7e513971330432b4d0f5b217cf5237dbc1/docs/models.md) | Supported model workflows and conversion information. | A two-case split-file preflight. For a longer run-through, see the [split GGUF loading guide](https://aimodelstart.com/en/guides/llama-cpp-load-split-gguf/). |

The table is not a substitute for upstream docs or an automatic repair tool. Error wording can change. Primary code references use immutable revisions; no library or model weights are bundled. Tests exercise lookup, not real runtimes.

## Add a case

Submit one reproducible, non-sensitive symptom with the correct tool, fixed source revision and a reversible validation step. Do not invent output, claim a cause from a generic error, or attach complete logs. Open source under MIT for this project's original code and data only. AI assistance was used to draft and implement this project.
