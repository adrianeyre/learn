# syntax=docker/dockerfile:1
# The Learn Café Sample App. Follows the Docker Course's best practice:
# a multi-stage build, a slim base image, and a non-root user.

# ---- Stage 1: build ----------------------------------------------------------
# Install dependencies into a virtual environment that the final stage copies.
FROM python:3.15.2-slim AS build
WORKDIR /app
RUN python -m venv /venv
ENV PATH="/venv/bin:$PATH"
# Copy only the requirements first, so this layer is cached until they change.
COPY requirements.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements.txt

# ---- Stage 2: run ------------------------------------------------------------
# Only the virtual environment and the app: no build tools, no pip cache.
FROM python:3.15.2-slim
LABEL org.opencontainers.image.title="Learn Café Sample App" \
      org.opencontainers.image.source="https://github.com/adrianeyre/learn"
# A user with no special rights runs the app.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin cafe \
 && mkdir /data && chown cafe /data
COPY --from=build /venv /venv
WORKDIR /app
COPY app/ app/
ENV PATH="/venv/bin:$PATH" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DATA_DIR=/data
USER 10001
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"]
# --no-control-socket: gunicorn's admin socket isn't needed, and would need a writable home folder.
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "2", "--no-control-socket", "--access-logfile", "-", "app.main:app"]
