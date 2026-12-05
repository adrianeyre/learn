# The menu service's image: Python and redis-py. The code itself isn't copied in: compose.yaml mounts this folder
# at /app, so after you change app.py, `docker compose restart menu` runs your new code without a rebuild.
FROM python:3.15.2-slim-trixie
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --disable-pip-version-check --root-user-action=ignore -r requirements.txt
USER nobody
CMD ["python", "app.py"]
