# syntax=docker/dockerfile:1
# The café's image for Lesson 11: the same code, plus the Kafka client. compose.yaml runs one part per container.
FROM python:3.15.2-slim
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin cafe \
    && mkdir /data && chown cafe /data
WORKDIR /app
COPY requirements-kafka.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements-kafka.txt
COPY cafe/ cafe/
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    CAFE_BUS=kafka \
    CAFE_DATA=/data \
    KAFKA_BOOTSTRAP_SERVERS=kafka:9092
USER cafe
ENTRYPOINT ["python", "-m", "cafe"]
