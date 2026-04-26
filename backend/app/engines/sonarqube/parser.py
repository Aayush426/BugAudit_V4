import logging
from typing import Dict, Any, List


logger = logging.getLogger("bugaudit.sonar.parser")
logger.setLevel(logging.INFO)


# ---------------------------------------------------------
# Metrics Parser
# ---------------------------------------------------------

def parse_metrics(data: Dict[str, Any]) -> Dict[str, Any]:

    if not data:
        return {}

    component = data.get("component", {})
    measures = component.get("measures", [])

    parsed = {}

    for m in measures:

        metric = m.get("metric")
        value = m.get("value")

        if value is None:
            value = m.get("period", {}).get("value")

        parsed[metric] = value

    return parsed


# ---------------------------------------------------------
# Issues Parser
# ---------------------------------------------------------

def parse_issues(data):

    issues = []

    # Handle both possible formats
    if isinstance(data, dict):
        raw_issues = data.get("issues", [])
    elif isinstance(data, list):
        raw_issues = data
    else:
        raw_issues = []

    for issue in raw_issues:

        issues.append({
            "type": issue.get("type"),
            "severity": issue.get("severity"),
            "message": issue.get("message"),
            "component": issue.get("component"),
            "rule": issue.get("rule"),
            "line": issue.get("line"),
            "status": issue.get("status"),
            "creation_date": issue.get("creationDate")
        })

    return issues

# ---------------------------------------------------------
# Hotspots Parser
# ---------------------------------------------------------

def parse_hotspots(data: Dict[str, Any]) -> List[Dict[str, Any]]:

    hotspots = data.get("hotspots", [])

    parsed_hotspots = []

    for hotspot in hotspots:

        parsed_hotspots.append({

            "key": hotspot.get("key"),

            "component": hotspot.get("component"),

            "project": hotspot.get("project"),

            "security_category": hotspot.get("securityCategory"),

            "vulnerability_probability": hotspot.get("vulnerabilityProbability"),

            "status": hotspot.get("status"),

            "line": hotspot.get("line"),

            "message": hotspot.get("message")

        })

    return parsed_hotspots


# ---------------------------------------------------------
# Quality Gate Parser
# ---------------------------------------------------------

def parse_quality_gate(data: Dict[str, Any]) -> Dict[str, Any]:

    status = data.get("projectStatus", {}).get("status")

    conditions = data.get("projectStatus", {}).get("conditions", [])

    parsed_conditions = []

    for cond in conditions:

        parsed_conditions.append({

            "metric": cond.get("metricKey"),

            "status": cond.get("status"),

            "actual_value": cond.get("actualValue"),

            "comparator": cond.get("comparator"),

            "error_threshold": cond.get("errorThreshold")

        })

    return {

        "status": status,

        "conditions": parsed_conditions

    }


# ---------------------------------------------------------
# File Component Parser
# ---------------------------------------------------------

def parse_project_files(data: Dict[str, Any]) -> List[Dict[str, Any]]:

    components = data.get("components", [])

    files = []

    for comp in components:

        files.append({

            "key": comp.get("key"),

            "path": comp.get("path"),

            "language": comp.get("language"),

            "qualifier": comp.get("qualifier")

        })

    return files


# ---------------------------------------------------------
# Duplication Parser
# ---------------------------------------------------------

def parse_duplications(data: Dict[str, Any]) -> List[Dict[str, Any]]:

    duplications = data.get("duplications", [])

    parsed = []

    for dup in duplications:

        blocks = dup.get("blocks", [])

        parsed_blocks = []

        for b in blocks:

            parsed_blocks.append({

                "from": b.get("from"),

                "size": b.get("size"),

                "component": b.get("component")

            })

        parsed.append({

            "blocks": parsed_blocks

        })

    return parsed


# ---------------------------------------------------------
# Issue Statistics
# ---------------------------------------------------------

def calculate_issue_statistics(issues: List[Dict[str, Any]]) -> Dict[str, int]:

    stats = {

        "CRITICAL": 0,

        "MAJOR": 0,

        "MINOR": 0,

        "INFO": 0

    }

    for issue in issues:

        severity = issue.get("severity")

        if severity in stats:
            stats[severity] += 1

    return stats


# ---------------------------------------------------------
# Vulnerability Statistics
# ---------------------------------------------------------

def vulnerability_statistics(issues: List[Dict[str, Any]]) -> Dict[str, int]:

    vulnerabilities = 0

    for issue in issues:

        if issue.get("type") == "VULNERABILITY":
            vulnerabilities += 1

    return {

        "total_vulnerabilities": vulnerabilities

    }