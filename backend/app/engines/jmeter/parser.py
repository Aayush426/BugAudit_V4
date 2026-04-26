import csv
import math
import statistics
from pathlib import Path


class JMeterResultParser:
    """
    Parses JMeter result files (.jtl) and extracts useful performance metrics.
    JMeter outputs .jtl files in CSV format by default.
    """

    def parse(self, results_file: str):

        results_path = Path(results_file)

        if not results_path.exists():
            raise FileNotFoundError("JMeter results file not found")

        response_times = []
        latencies = []
        connect_times = []
        success_count = 0
        error_count = 0
        timestamps = []
        labels = {}
        response_codes = {}
        error_messages = {}
        samples = []
        bytes_received = 0
        bytes_sent = 0
        label_metrics = {}

        with open(results_path, newline="", encoding="utf-8") as f:

            reader = csv.DictReader(f)

            for row in reader:

                try:
                    elapsed = int(row.get("elapsed", 0))
                    timestamp = int(row.get("timeStamp", 0))
                    success = row.get("success", "true").strip().lower()
                    label = row.get("label", "request")
                    response_code = str(row.get("responseCode", "unknown"))
                    response_message = row.get("responseMessage", "").strip() or "Unknown response"
                    latency = int(row.get("Latency", row.get("latency", 0) or 0))
                    connect_time = int(row.get("Connect", row.get("connectTime", 0) or 0))
                    sample_bytes = int(row.get("bytes", 0) or 0)
                    sent_bytes = int(row.get("sentBytes", 0) or 0)

                    response_times.append(elapsed)
                    latencies.append(latency)
                    connect_times.append(connect_time)
                    timestamps.append(timestamp)
                    labels[label] = labels.get(label, 0) + 1
                    response_codes[response_code] = response_codes.get(response_code, 0) + 1
                    bytes_received += sample_bytes
                    bytes_sent += sent_bytes

                    label_bucket = label_metrics.setdefault(label, {
                        "label": label,
                        "requests": 0,
                        "failures": 0,
                        "elapsed_total": 0,
                        "latency_total": 0,
                        "connect_total": 0,
                        "min_response_time_ms": None,
                        "max_response_time_ms": 0,
                        "response_times": [],
                        "response_codes": {},
                    })
                    label_bucket["requests"] += 1
                    label_bucket["elapsed_total"] += elapsed
                    label_bucket["latency_total"] += latency
                    label_bucket["connect_total"] += connect_time
                    label_bucket["response_times"].append(elapsed)
                    label_bucket["response_codes"][response_code] = label_bucket["response_codes"].get(response_code, 0) + 1
                    label_bucket["min_response_time_ms"] = (
                        elapsed
                        if label_bucket["min_response_time_ms"] is None
                        else min(label_bucket["min_response_time_ms"], elapsed)
                    )
                    label_bucket["max_response_time_ms"] = max(label_bucket["max_response_time_ms"], elapsed)

                    if len(samples) < 120:
                        samples.append({
                            "timestamp": timestamp,
                            "elapsed_ms": elapsed,
                            "latency_ms": latency,
                            "connect_ms": connect_time,
                            "label": label,
                            "success": success == "true",
                            "response_code": response_code,
                        })

                    if success == "true":
                        success_count += 1
                    else:
                        error_count += 1
                        label_bucket["failures"] += 1
                        error_messages[response_message] = error_messages.get(response_message, 0) + 1

                except (ValueError, KeyError):
                    # skip malformed rows
                    continue

        total_requests = success_count + error_count

        if total_requests == 0:
            return {
                "total_requests": 0,
                "errors": 0,
                "success": 0
            }

        avg_response = statistics.mean(response_times)
        min_response = min(response_times)
        max_response = max(response_times)

        p90 = self.percentile(response_times, 90)
        p95 = self.percentile(response_times, 95)

        error_rate = error_count / total_requests

        # throughput calculation
        duration_seconds = (
            (max(timestamps) - min(timestamps)) / 1000
            if len(timestamps) > 1 else 0
        )

        throughput = (
            total_requests / duration_seconds
            if duration_seconds > 0 else 0
        )

        success_rate = (success_count / total_requests) * 100 if total_requests else 0
        median_response = statistics.median(response_times) if response_times else 0
        p99 = self.percentile(response_times, 99)
        apdex_t = 500
        satisfied = sum(1 for rt in response_times if rt <= apdex_t)
        tolerating = sum(1 for rt in response_times if apdex_t < rt <= apdex_t * 4)
        apdex = ((satisfied + (tolerating / 2)) / total_requests) if total_requests else 0
        timeline = self._summarize_samples(samples)
        label_summary = self._build_label_summary(label_metrics)
        quality_gates = self._build_quality_gates(
            error_rate=round(error_rate * 100, 2),
            p95=round(p95, 2),
            throughput=round(throughput, 2),
            apdex=round(apdex, 3),
            success_rate=round(success_rate, 2),
        )
        recommendations = self._build_recommendations(
            error_rate=round(error_rate * 100, 2),
            p95=round(p95, 2),
            max_response=max_response,
            throughput=round(throughput, 2),
            apdex=round(apdex, 3),
            top_errors=error_messages,
            failed_requests=error_count,
        )

        return {
            "total_requests": total_requests,
            "success_requests": success_count,
            "failed_requests": error_count,
            "success_rate": round(success_rate, 2),
            "error_rate": round(error_rate * 100, 2),
            "avg_response_time_ms": round(avg_response, 2),
            "median_response_time_ms": round(median_response, 2),
            "min_response_time_ms": min_response,
            "max_response_time_ms": max_response,
            "p90_latency_ms": round(p90, 2),
            "p95_latency_ms": round(p95, 2),
            "p99_latency_ms": round(p99, 2),
            "avg_latency_ms": round(statistics.mean(latencies), 2) if latencies else 0,
            "avg_connect_time_ms": round(statistics.mean(connect_times), 2) if connect_times else 0,
            "throughput_req_per_sec": round(throughput, 2),
            "duration_seconds": round(duration_seconds, 2),
            "bytes_received": bytes_received,
            "bytes_sent": bytes_sent,
            "apdex_t_500ms": round(apdex, 3),
            "response_codes": response_codes,
            "labels": labels,
            "label_summary": label_summary,
            "top_errors": [
                {"message": message, "count": count}
                for message, count in sorted(error_messages.items(), key=lambda item: item[1], reverse=True)[:8]
            ],
            "samples_over_time": timeline,
            "latency_distribution": self._build_latency_distribution(response_times, total_requests),
            "quality_gates": quality_gates,
            "recommendations": recommendations,
        }

    def percentile(self, data, percentile):

        if not data:
            return 0

        data_sorted = sorted(data)

        k = (len(data_sorted) - 1) * (percentile / 100)

        f = int(k)
        c = min(f + 1, len(data_sorted) - 1)

        if f == c:
            return data_sorted[int(k)]

        d0 = data_sorted[f] * (c - k)
        d1 = data_sorted[c] * (k - f)

        return d0 + d1

    def _summarize_samples(self, samples):
        if not samples:
            return []

        first_ts = min(sample["timestamp"] for sample in samples)
        buckets = {}

        for sample in samples:
            offset = max(sample["timestamp"] - first_ts, 0)
            bucket_key = math.floor(offset / 5000)
            bucket = buckets.setdefault(bucket_key, {
                "bucket": bucket_key,
                "requests": 0,
                "failures": 0,
                "avg_response_time_ms": 0,
                "throughput_req_per_sec": 0,
                "timestamp": first_ts + (bucket_key * 5000),
            })
            bucket["requests"] += 1
            if not sample["success"]:
                bucket["failures"] += 1
            bucket["avg_response_time_ms"] += sample["elapsed_ms"]

        timeline = []
        for bucket_key in sorted(buckets.keys()):
            bucket = buckets[bucket_key]
            requests = bucket["requests"] or 1
            timeline.append({
                "timestamp": bucket["timestamp"],
                "requests": bucket["requests"],
                "failures": bucket["failures"],
                "avg_response_time_ms": round(bucket["avg_response_time_ms"] / requests, 2),
                "throughput_req_per_sec": round(bucket["requests"] / 5, 2),
            })

        return timeline

    def _build_label_summary(self, label_metrics):
        summary = []
        for label, bucket in sorted(label_metrics.items(), key=lambda item: item[1]["requests"], reverse=True):
            requests = bucket["requests"] or 1
            failures = bucket["failures"]
            response_times = bucket["response_times"]
            summary.append({
                "label": label,
                "requests": bucket["requests"],
                "failures": failures,
                "success_rate": round(((bucket["requests"] - failures) / requests) * 100, 2),
                "error_rate": round((failures / requests) * 100, 2),
                "avg_response_time_ms": round(bucket["elapsed_total"] / requests, 2),
                "avg_latency_ms": round(bucket["latency_total"] / requests, 2),
                "avg_connect_time_ms": round(bucket["connect_total"] / requests, 2),
                "min_response_time_ms": bucket["min_response_time_ms"] or 0,
                "p95_latency_ms": round(self.percentile(response_times, 95), 2),
                "max_response_time_ms": bucket["max_response_time_ms"],
                "response_codes": bucket["response_codes"],
            })
        return summary[:10]

    def _build_latency_distribution(self, response_times, total_requests):
        if not response_times or not total_requests:
            return []

        bands = [
            ("<= 200 ms", lambda rt: rt <= 200, "#16a34a"),
            ("201 - 500 ms", lambda rt: 200 < rt <= 500, "#2563eb"),
            ("501 - 1000 ms", lambda rt: 500 < rt <= 1000, "#d97706"),
            ("> 1000 ms", lambda rt: rt > 1000, "#dc2626"),
        ]
        return [
            {
                "label": label,
                "count": count,
                "percentage": round((count / total_requests) * 100, 2),
                "color": color,
            }
            for label, matcher, color in bands
            for count in [sum(1 for rt in response_times if matcher(rt))]
        ]

    def _build_quality_gates(self, error_rate, p95, throughput, apdex, success_rate):
        return [
            {
                "id": "error-rate",
                "label": "Error rate",
                "value": f"{error_rate}%",
                "target": "<= 1%",
                "passed": error_rate <= 1,
            },
            {
                "id": "p95-latency",
                "label": "P95 latency",
                "value": f"{p95} ms",
                "target": "<= 800 ms",
                "passed": p95 <= 800,
            },
            {
                "id": "throughput",
                "label": "Throughput",
                "value": f"{throughput} req/s",
                "target": ">= 5 req/s",
                "passed": throughput >= 5,
            },
            {
                "id": "apdex",
                "label": "Apdex",
                "value": f"{apdex}",
                "target": ">= 0.85",
                "passed": apdex >= 0.85,
            },
            {
                "id": "success-rate",
                "label": "Success rate",
                "value": f"{success_rate}%",
                "target": ">= 99%",
                "passed": success_rate >= 99,
            },
        ]

    def _build_recommendations(self, error_rate, p95, max_response, throughput, apdex, top_errors, failed_requests):
        recommendations = []

        if error_rate > 1:
            recommendations.append("Investigate failing requests and align expected status codes before scaling traffic.")
        if p95 > 800:
            recommendations.append("P95 latency is elevated. Focus on the slowest endpoint and database or upstream calls.")
        if max_response > 2000:
            recommendations.append("Long tail latency is high. Add server-side tracing around the slowest transactions.")
        if throughput < 5 and failed_requests == 0:
            recommendations.append("Throughput is low for the current load. Check thread settings, ramp-up, and backend worker limits.")
        if apdex < 0.85:
            recommendations.append("User experience score is below target. Tune caching, payload size, and connection reuse.")
        if top_errors:
            dominant_error = max(top_errors.items(), key=lambda item: item[1])[0]
            recommendations.append(f"Most common failure message: {dominant_error}. Prioritize this error signature first.")

        if not recommendations:
            recommendations.append("Run looks stable. Use this profile as the baseline and compare future regressions against it.")

        return recommendations[:5]
