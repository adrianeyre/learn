"""Checks the API still keeps the promises in its published contract, contract/openapi.json.

Adding things (a new URL, a new response field, a new optional request field) is safe: clients ignore what they
don't know about. Taking things away or changing them breaks clients that rely on them."""

METHODS = {"get", "post", "put", "patch", "delete"}


def type_of(schema: dict) -> str:
    if "$ref" in schema:
        return schema["$ref"].rsplit("/", 1)[-1]
    if "anyOf" in schema:
        return " or ".join(type_of(s) for s in schema["anyOf"])
    if schema.get("type") == "array":
        return f"list of {type_of(schema.get('items', {}))}"
    return schema.get("type", "anything")


def breaking_changes(published: dict, current: dict) -> list[str]:
    problems = []
    for path, operations in published["paths"].items():
        for method in operations.keys() & METHODS:
            if method not in current["paths"].get(path, {}):
                problems.append(f"{method.upper()} {path} was removed")

    now = current.get("components", {}).get("schemas", {})
    for name, schema in published.get("components", {}).get("schemas", {}).items():
        if name not in now:
            problems.append(f"{name} was removed")
            continue
        for field, field_schema in schema.get("properties", {}).items():
            if field not in now[name].get("properties", {}):
                problems.append(f"{name}.{field} was removed")
            elif type_of(field_schema) != type_of(now[name]["properties"][field]):
                problems.append(
                    f"{name}.{field} changed from {type_of(field_schema)} to {type_of(now[name]['properties'][field])}"
                )
        for field in set(now[name].get("required", [])) - set(schema.get("required", [])):
            if field not in schema.get("properties", {}):
                problems.append(f"{name}.{field} is new and required")
    return problems
