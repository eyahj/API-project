FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for caching
COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install gunicorn

# Copy application code
COPY backend/ backend/
COPY wsgi.py .

# Create instance folder
RUN mkdir -p backend/app/instance

# Expose port
EXPOSE 5000

# Environment variables
ENV FLASK_APP=wsgi.py
ENV FLASK_CONFIG=production
ENV PYTHONPATH=/app

# Run command
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "wsgi:app"]
