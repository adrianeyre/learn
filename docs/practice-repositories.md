# Sample App and Practice Repositories

[← Back to the README](../README.md)

Terminal Labs run in the browser and need nothing installed. Some Courses also let Learners run the same commands for
real, using code from this repository. You don't need any of it to run the Learn site itself.

## The Sample App: the Learn Café

[`sample-app/`](../sample-app/) is a small Python (Flask) web service: a pretend café that takes orders. The Docker,
Kubernetes, Kafka, HTTP & curl, CI/CD, Monitoring and Helm & GitOps Courses all build on it. Its
[README](../sample-app/README.md) explains every file.

**Needs:** Docker (Docker Desktop on macOS and Windows, Docker Engine on Linux). Some Courses add kind, kubectl, Helm
or Python 3.15.

```sh
cd sample-app
docker build --tag learn-cafe:1.0 .
docker run --rm --publish 8000:8000 learn-cafe:1.0
curl http://localhost:8000/
```

On Windows, run these in WSL 2 with Docker Desktop's WSL integration turned on (see the
[Windows guide](setup/windows.md#option-a-wsl-2-recommended)). In PowerShell the same `docker` commands work, but use
`curl.exe` instead of `curl`.

## Practice Repositories

A Course that needs its own codebase has a **Practice Repository**: one script builds it on your computer, with a
tag for the start and end of every Lesson. Each script never changes your global Git settings, and `--force` starts
again from scratch.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/tdd-practice/setup.sh            # creates ./learn-tdd-practice
bash learn/src/practice/tdd-practice/setup.sh --force    # start again from scratch
```

| Folder                                                                            | Course                               | Needs (as well as Git 2.28+)                                       | Windows  |
| --------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------ | -------- |
| [`src/practice/cli-practice/`](../src/practice/cli-practice/)                     | The Command Line                     | bash 3.2+                                                          | WSL      |
| [`src/practice/bash-practice/`](../src/practice/bash-practice/)                   | Bash Scripting                       | Bash 5 (`brew install bash` on a Mac)                              | WSL      |
| [`src/practice/git-practice/`](../src/practice/git-practice/)                     | Git                                  | —                                                                  | Git Bash |
| [`src/practice/networking-practice/`](../src/practice/networking-practice/)       | Networking for Developers            | Docker with Compose                                                | WSL      |
| [`src/practice/sql-practice/`](../src/practice/sql-practice/)                     | SQL & PostgreSQL                     | Docker with Compose                                                | WSL      |
| [`src/practice/redis-practice/`](../src/practice/redis-practice/)                 | Redis & Caching                      | Docker with Compose, `curl`                                        | WSL      |
| [`src/practice/terraform-practice/`](../src/practice/terraform-practice/)         | Terraform                            | Docker, Terraform 1.17+ (or OpenTofu)                              | WSL      |
| [`src/practice/cdk-practice/`](../src/practice/cdk-practice/)                     | AWS CDK in TypeScript                | Node.js 24+ (Lessons 3 and 11: AWS CLI, an AWS account)            | WSL      |
| [`src/practice/clean-practice/`](../src/practice/clean-practice/)                 | Clean Code                           | Python 3.12+                                                       | WSL      |
| [`src/practice/fp-practice/`](../src/practice/fp-practice/)                       | Functional Programming Concepts      | Python 3.12+                                                       | WSL      |
| [`src/practice/oop-practice/`](../src/practice/oop-practice/)                     | Object-Oriented Programming          | Python 3.12+                                                       | WSL      |
| [`src/practice/solid-practice/`](../src/practice/solid-practice/)                 | SOLID Principles                     | Python 3.12+                                                       | WSL      |
| [`src/practice/tdd-practice/`](../src/practice/tdd-practice/)                     | Test-Driven Development              | Python 3.12+                                                       | WSL      |
| [`src/practice/patterns-practice/`](../src/practice/patterns-practice/)           | Design Patterns                      | Python 3.12+                                                       | WSL      |
| [`src/practice/ddd-practice/`](../src/practice/ddd-practice/)                     | Domain-Driven Design                 | Python 3.12+                                                       | WSL      |
| [`src/practice/architecture-practice/`](../src/practice/architecture-practice/)   | Software Architecture Styles         | Python 3.12+, `curl`                                               | WSL      |
| [`src/practice/eda-practice/`](../src/practice/eda-practice/)                     | Event-Driven Architecture            | Python 3.12+ (Lesson 11: Docker)                                   | WSL      |
| [`src/practice/api-practice/`](../src/practice/api-practice/)                     | API Design                           | Python 3.12+, `curl`                                               | WSL      |
| [`src/practice/secure-practice/`](../src/practice/secure-practice/)               | Secure Coding                        | Python 3.12+, `curl`                                               | WSL      |
| [`src/practice/dsa-practice/`](../src/practice/dsa-practice/)                     | Data Structures & Algorithms         | Python 3.12+                                                       | WSL      |
| [`src/practice/db-practice/`](../src/practice/db-practice/)                       | Databases & Data Modelling           | Python 3.12+                                                       | WSL      |
| [`src/practice/concurrency-practice/`](../src/practice/concurrency-practice/)     | Concurrency & Async                  | Python 3.12+                                                       | WSL      |
| [`src/practice/debug-practice/`](../src/practice/debug-practice/)                 | Debugging & Troubleshooting          | Python 3.12+                                                       | WSL      |
| [`src/practice/observability-practice/`](../src/practice/observability-practice/) | Observability                        | Python 3.12+, `curl`                                               | WSL      |
| [`src/practice/llm-practice/`](../src/practice/llm-practice/)                     | How LLMs Work                        | Python 3.12+ (free and offline: no account or API key)             | WSL      |
| [`src/practice/llmapp-practice/`](../src/practice/llmapp-practice/)               | Building with LLMs                   | Python 3.12+ (a real model is optional)                            | WSL      |
| [`src/practice/agents-practice/`](../src/practice/agents-practice/)               | AI Agents & Tool Use                 | Python 3.12+                                                       | WSL      |
| [`src/practice/rag-practice/`](../src/practice/rag-practice/)                     | Retrieval-Augmented Generation (RAG) | Python 3.12+ (free and offline: no account or API key)             | WSL      |
| [`src/practice/langgraph-practice/`](../src/practice/langgraph-practice/)         | LangGraph                            | Python 3.12+ (free: no account or API key; offline once installed) | WSL      |

Every one works on macOS and Linux natively. Each folder's README has the full steps, the tags and what each Lesson
uses.

### Installing Python 3.12+

| macOS                 | Linux (Ubuntu / Debian)                 | Windows (in WSL)        |
| --------------------- | --------------------------------------- | ----------------------- |
| `brew install python` | `sudo apt install python3 python3-venv` | as Linux, inside Ubuntu |

The Python repositories use a virtual environment: `python3 -m venv .venv`, `source .venv/bin/activate`, then
`pip install -r requirements.txt`.

## Testing them

Each Practice Repository has a `test.sh` that builds it and checks every exercise, and
[`scripts/ci/practice-suites.sh`](../scripts/ci/practice-suites.sh) runs several (each in its own virtualenv):

```sh
bash src/practice/tdd-practice/test.sh
scripts/ci/practice-suites.sh tdd dsa
```

The Sample App's tests run with pytest:

```sh
cd sample-app
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
```

CI runs all of these when their files change; see [Continuous integration](continuous-integration.md).
