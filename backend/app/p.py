import requests

response = requests.post(
    "https://api.osv.dev/v1/query",
    json={
        "package": {"name": "django"},
        "version": "1.2"
    }
)

print(response.json())