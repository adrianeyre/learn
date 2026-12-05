# 23. AI Courses taught with a deterministic Practice Model

Date: 2026-12-04

## Status

Accepted. Applies to the four AI Courses in Development Fundamentals: How LLMs Work, Building with LLMs,
Retrieval-Augmented Generation (RAG) and AI Agents & Tool Use (PRD §10.51–§10.54). Builds on
[ADR 0015](0015-terminal-labs-and-3d-clips.md) (Terminal Labs show what the real tool prints) and
[ADR 0020](0020-third-party-libraries-in-practice-repositories.md) (standard library first).

## Context

Learners increasingly build features on **Large Language Models** (LLMs): chat assistants, question answering over
documents and agents that take actions. Learn's AI Courses teach how they work and how to build with them, using the
Learn Café's "Ask the Café" assistant as the thread.

Teaching it hands-on raises four problems that no earlier Course had:

1. **Real models cost money and need accounts.** Hosted models need an API key and a payment card. Learn's rule is
   that hands-on work is free, and the only paid Lessons are Cloud Lessons with a Cost Callout (PRD §5.3).
2. **Real models aren't repeatable.** The same prompt gives a different answer on each run, and a different answer
   again next month when the model is updated. A Terminal Lab must show exactly what the Learner will see
   (ADR 0015), so it can't quote a real model's output.
3. **Real models are slow to set up and run.** Running an open-weights model locally (for example with Ollama) means
   a multi-gigabyte download and a reasonably powerful computer, which many Learners don't have.
4. **The ideas live inside the model.** Tokens, next-token probabilities, temperature, context windows and embeddings
   are easiest to learn when you can see them, and most hosted APIs show only some of them.

## Decision

- **Every AI Course's Practice Repository includes a Practice Model**: a small, scripted stand-in for an LLM, in
  plain Python with the standard library only. It is free, works offline, needs no account or API key and gives the
  same output on every computer, every time.
- **It behaves like a real model in the ways the Courses teach**, and says plainly that it is a teaching model:
  - its own tiny **tokeniser**, which splits text into word pieces with a fixed vocabulary (so rare words, numbers
    and other languages take more tokens);
  - a small **base model** that predicts the next token from counts over a café text corpus, with
    **next-token probabilities** you can print, **seeded sampling** with `temperature` and `top_p`, and a fixed
    **context window** measured in its own tokens;
  - fixed **embeddings**: hand-made vectors for café words, so cosine similarity between menu items is the same
    everywhere;
  - an **assistant** with **authored responses** for every prompt the Lessons use, including deliberately wrong
    ones (such as an invented allergen claim) where a Lesson needs to show a failure, and an **explained fallback**
    for any other prompt that says it is the Practice Model and how to use a real model instead;
  - **structured output**, **tool calling** and **streaming** in the shape real chat APIs use (messages with roles,
    `tool_calls`, JSON responses and streamed chunks), so code written against it carries over.
- **It is built once**, in How LLMs Work's `learn-llm-practice`, as a self-contained `practice_model` package with
  its own README and tests. Building with LLMs (`learn-llmapp-practice`), RAG (`learn-rag-practice`) and AI Agents &
  Tool Use (`learn-agents-practice`) copy the package unchanged and add their own authored responses alongside it.
- **A real model is optional.** Setting `PRACTICE_MODEL_URL` (and, where needed, `PRACTICE_MODEL_NAME` and
  `PRACTICE_MODEL_API_KEY`) sends the same chat calls to any OpenAI-compatible endpoint, such as a local Ollama
  server. Each README says this is optional, may cost money, and gives answers that differ from the Terminal Labs.
- **CI checks the script**: every prompt a Terminal Lab sends to the assistant must have an authored response, so a
  Lab can never quote the fallback by accident.
- **Vendors are named, never taught.** Lessons may name model providers and open-weights models as examples, but no
  Lesson depends on one, and none is a Cloud Lesson.

## Consequences

- Every AI Lesson works for every Learner, free and offline, and its Terminal Labs are faithful: the Practice Model
  prints exactly what the Lab shows.
- Learners can see inside the model (tokens, probabilities, sampling, the context window and embeddings) in a way
  hosted APIs don't allow.
- The Practice Model is not a real LLM: it can only answer the prompts it was written for. Lessons say so the first
  time they use it, and the fallback explains it whenever a Learner strays. Learners who want the real thing point it
  at a real endpoint, and accept that its answers differ.
- Authored responses are content that must be kept in step with the Lessons. The CI check catches a Lab prompt with no
  response; a change to a response means re-running the Labs that quote it.
- Four Practice Repositories hold copies of the same package. A fix to the Practice Model is made in
  `learn-llm-practice` first and copied to the others, and each repository's tests catch a copy that has drifted.
