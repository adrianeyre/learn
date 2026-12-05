# syntax=docker/dockerfile:1
# Runs the Kafka Streams example apps that ship with Kafka (Kafka › Stream Processing).
# Kafka Streams keeps its state in RocksDB, which needs the C++ runtime library. The
# apache/kafka image is based on Alpine and leaves it out, so this image adds it.
FROM apache/kafka:4.4.0
USER root
RUN apk add --no-cache libstdc++
USER appuser
