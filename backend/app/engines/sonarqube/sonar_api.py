import requests
import logging
import time
from typing import Dict, Any, Optional, List

from app.config import settings

SONAR_URL = settings.SONAR_URL
SONAR_TOKEN = settings.SONAR_TOKEN


logger = logging.getLogger("bugaudit.sonar.api")
logger.setLevel(logging.INFO)


class SonarAPIError(Exception):
    pass


class SonarAPIClient:

    def __init__(self):

        self.base_url = SONAR_URL.rstrip("/")
        self.token = SONAR_TOKEN

        self.session = requests.Session()
        self.session.auth = (self.token, "")

        self.timeout = 20

    # -----------------------------------------------------
    # Core request wrapper
    # -----------------------------------------------------

    def _request(
        self,
        endpoint: str,
        params: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:

        url = f"{self.base_url}{endpoint}"

        try:

            response = self.session.get(
                url,
                params=params,
                timeout=self.timeout
            )

            if response.status_code != 200:
                raise SonarAPIError(
                    f"Sonar API error {response.status_code}: {response.text}"
                )

            return response.json()

        except requests.RequestException as e:
            raise SonarAPIError(str(e))

    # -----------------------------------------------------
    # Pagination helper
    # -----------------------------------------------------

    def _paginated_request(
        self,
        endpoint: str,
        params: Dict[str, Any],
        key: str
    ) -> List[Dict[str, Any]]:

        results = []
        page = 1

        while True:

            params["p"] = page
            params["ps"] = 100

            data = self._request(endpoint, params)

            items = data.get(key, [])

            results.extend(items)

            if len(items) < 100:
                break

            page += 1

        return results

    # -----------------------------------------------------
    # Issues
    # -----------------------------------------------------

    def get_issues(
        self,
        project_key: str,
        severity: Optional[str] = None,
        issue_type: Optional[str] = None
    ) -> List[Dict[str, Any]]:

        params = {
            "componentKeys": project_key
        }

        if severity:
            params["severities"] = severity

        if issue_type:
            params["types"] = issue_type

        return self._paginated_request(
            "/api/issues/search",
            params,
            "issues"
        )

    # -----------------------------------------------------
    # Security Hotspots
    # -----------------------------------------------------

    def get_hotspots(self, project_key: str):

        return self._paginated_request(
            "/api/hotspots/search",
            {"projectKey": project_key},
            "hotspots"
        )

    def get_hotspot_details(self, hotspot_key: str):

        return self._request(
            "/api/hotspots/show",
            {"hotspot": hotspot_key}
        )

    # -----------------------------------------------------
    # Metrics
    # -----------------------------------------------------

    def get_metrics(self, project_key: str):

        metric_keys = ",".join([
            "bugs",
            "vulnerabilities",
            "code_smells",
            "coverage",
            "duplicated_lines_density",
            "ncloc",
            "complexity",
            "cognitive_complexity",
            "reliability_rating",
            "security_rating",
            "sqale_index",
            "security_hotspots"
        ])

        return self._request(
            "/api/measures/component",
            {
                "component": project_key,
                "metricKeys": metric_keys
            }
        )

    # -----------------------------------------------------
    # Metrics history (great for dashboards)
    # -----------------------------------------------------

    def get_metrics_history(self, project_key: str, metric: str):

        return self._request(
            "/api/measures/search_history",
            {
                "component": project_key,
                "metrics": metric
            }
        )

    # -----------------------------------------------------
    # Quality Gate
    # -----------------------------------------------------

    def get_quality_gate(self, project_key: str):

        return self._request(
            "/api/qualitygates/project_status",
            {"projectKey": project_key}
        )

    # -----------------------------------------------------
    # Project information
    # -----------------------------------------------------

    def get_project_info(self, project_key: str):

        return self._request(
            "/api/components/show",
            {"component": project_key}
        )

    def search_projects(self):

        return self._request("/api/projects/search")

    # -----------------------------------------------------
    # Project files
    # -----------------------------------------------------

    def get_project_files(self, project_key: str):

        return self._paginated_request(
            "/api/components/tree",
            {
                "component": project_key,
                "qualifiers": "FIL"
            },
            "components"
        )

    # -----------------------------------------------------
    # Duplications
    # -----------------------------------------------------

    def get_duplications(self, file_key: str):

        return self._request(
            "/api/duplications/show",
            {"key": file_key}
        )

    # -----------------------------------------------------
    # Background task monitoring
    # -----------------------------------------------------

    def get_task_status(self, task_id: str):

        return self._request(
            "/api/ce/task",
            {"id": task_id}
        )

    def wait_for_task(self, task_id: str):

        while True:

            data = self.get_task_status(task_id)

            status = data["task"]["status"]

            if status in ["SUCCESS", "FAILED", "CANCELED"]:
                return data

            time.sleep(2)

    # -----------------------------------------------------
    # Quality Profiles
    # -----------------------------------------------------

    def get_quality_profiles(self):

        return self._request("/api/qualityprofiles/search")

    # -----------------------------------------------------
    # Languages detected
    # -----------------------------------------------------

    def get_languages(self):

        return self._request("/api/languages/list")

    # -----------------------------------------------------
    # Rules
    # -----------------------------------------------------

    def search_rules(self):

        return self._request("/api/rules/search")