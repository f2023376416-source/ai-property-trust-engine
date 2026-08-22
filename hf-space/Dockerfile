FROM python:3.12-slim

WORKDIR /app
COPY hf-space/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY hf-space ./hf-space
COPY animation_engine ./animation_engine

EXPOSE 7860
CMD ["uvicorn", "app:app", "--app-dir", "/app/hf-space", "--host", "0.0.0.0", "--port", "7860"]
