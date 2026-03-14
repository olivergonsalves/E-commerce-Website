FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt ./
RUN apt-get update && apt-get install -y ca-certificates && update-ca-certificates
RUN python -m pip install --upgrade pip setuptools wheel --trusted-host pypi.org --trusted-host files.pythonhosted.org
RUN pip install --no-cache-dir -r requirements.txt --trusted-host pypi.org --trusted-host files.pythonhosted.org

COPY . .

CMD ["python", "app.py"]
