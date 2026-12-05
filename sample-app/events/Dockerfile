# syntax=docker/dockerfile:1
# The café's Kafka producer ("till") and consumer ("kitchen"). Same pattern as the
# Sample App: multi-stage build, slim base image, non-root user.
# Build from sample-app/: docker build --file events/Dockerfile --tag learn-cafe-events .

FROM python:3.15.2-slim AS build
RUN python -m venv /venv
ENV PATH="/venv/bin:$PATH"
COPY events/requirements.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements.txt

FROM python:3.15.2-slim
LABEL org.opencontainers.image.title="Learn Café order events" \
      org.opencontainers.image.source="https://github.com/adrianeyre/learn"
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin cafe
COPY --from=build /venv /venv
WORKDIR /app
COPY events/*.py events/
ENV PATH="/venv/bin:$PATH" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    KAFKA_BOOTSTRAP_SERVERS=kafka:9092
USER 10001
CMD ["python", "-m", "events.consumer"]
