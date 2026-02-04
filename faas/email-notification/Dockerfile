FROM python:3.11-slim

WORKDIR /app

COPY handler.py .

ENV PORT=8086

EXPOSE 8086

CMD ["python", "handler.py"]
