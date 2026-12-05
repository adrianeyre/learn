"""A correlation ID for each request: one id shared by every log line the request causes, in every service.

It lives in a context variable, so code deep inside the service can log without passing the id around, and two
requests handled at the same time (each on its own thread) never see each other's id.
"""

import contextvars
import logging
import uuid

from opentelemetry import trace

HEADER = "X-Correlation-ID"

correlation_id = contextvars.ContextVar("correlation_id", default=None)


def new_id():
    """A random id, such as 3f9c2a71d04b4e8a: 16 hex digits is plenty to tell requests apart."""
    return uuid.uuid4().hex[:16]


class CorrelationFilter(logging.Filter):
    """Adds the current request's correlation ID to every log record, if there is one."""

    def filter(self, record):
        current = correlation_id.get()
        if current:
            record.correlation_id = current
        return True


class TraceFilter(logging.Filter):
    """Adds the current trace and span ids to every log record made inside a span, so a log line leads to its trace."""

    def filter(self, record):
        span = trace.get_current_span().get_span_context()
        if span.is_valid:
            record.trace_id = trace.format_trace_id(span.trace_id)
            record.span_id = trace.format_span_id(span.span_id)
        return True
