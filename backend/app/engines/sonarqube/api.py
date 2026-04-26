import requests
from config import SONAR_URL, SONAR_TOKEN


class SonarAPI:

    def __init__(self):
        self.base_url = SONAR_URL
        self.token = SONAR_TOKEN

    def get(self, endpoint, params=None):
        url = f"{self.base_url}{endpoint}"

        response = requests.get(
            url,
            params=params,
            auth=(self.token, "")
        )

        if response.status_code != 200:
            raise Exception(f"Sonar API Error: {response.text}")

        return response.json()

    def get_project_metrics(self, project_key):

        metric_keys = ",".join([
            "bugs",
            "vulnerabilities",
            "code_smells",
            "coverage",
            "duplicated_lines_density",
            "ncloc",
            "complexity",
            "cognitive_complexity",
            "sqale_index",
            "reliability_rating",
            "security_rating",
            "maintainability_rating",
            "security_hotspots"
        ])

        return self.get(
            "/api/measures/component",
            {
                "component": project_key,
                "metricKeys": metric_keys
            }
        )

    def get_issues(self, project_key):

        return self.get(
            "/api/issues/search",
            {
                "componentKeys": project_key,
                "ps": 100
            }
        )

    def get_hotspots(self, project_key):

        return self.get(
            "/api/hotspots/search",
            {
                "projectKey": project_key
            }
        )

    def get_quality_gate(self, project_key):

        return self.get(
            "/api/qualitygates/project_status",
            {
                "projectKey": project_key
            }
        )

    def get_project_info(self, project_key):

        return self.get(
            "/api/components/show",
            {
                "component": project_key
            }
        )