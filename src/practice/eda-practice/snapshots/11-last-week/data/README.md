# Last week's events

`last-week.jsonl` is the event store from last week, saved by the café as it was then. Old events are never changed,
so every new version of the café must still be able to read them. Try it with:

```sh
CAFE_STORE=data/last-week.jsonl CAFE_DASHBOARD=last-week.json python -m cafe rebuild
```
