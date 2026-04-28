FROM python:3.11-slim

WORKDIR /app

# Install system dependencies if required for compiling python packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Expose port
EXPOSE 5000

# Set environment variables
ENV TF_USE_LEGACY_KERAS=1

# Run the server
CMD ["python", "server.py"]
