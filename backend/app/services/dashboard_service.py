from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List

from app.models.schemas import DashboardRecord, DashboardSummary, DashboardItem
from app.db.mongodb import get_db


class DashboardService:
    """
    MongoDB-backed dashboard service.

    Stores prediction records in MongoDB and provides aggregated
    statistics for the dashboard page. Each record is associated
    with a user_id for personalized data retrieval.
    """

    async def add_prediction(
        self,
        user_id: str,
        age: float,
        bmi: float,
        pregnancies: float,
        risk_level: str,
        probability: float,
    ) -> None:
        """
        Insert a new prediction record into MongoDB.
        """
        db = get_db()
        doc = {
            "user_id": user_id,
            "age": age,
            "bmi": bmi,
            "gmd_result": 1 if "high" in risk_level.lower() else 0,
            "risk_result": risk_level,
            "probability": probability,
            "date": datetime.utcnow(),
        }
        await db["predictions"].insert_one(doc)

    async def get_summary_for_user(self, user_id: str) -> DashboardSummary:
        """
        Retrieve dashboard metrics for a specific user from MongoDB.
        """
        db = get_db()
        cursor = db["predictions"].find({"user_id": user_id}).sort("date", -1)
        records_raw = await cursor.to_list(length=100)

        if not records_raw:
            return DashboardSummary(
                total_assessments=0,
                average_bmi=0.0,
                high_risk_count=0,
                gdm_negative_count=0,
                bmi_history=[],
                risk_history=[],
                dates=[],
                recent=[],
            )

        # Convert raw MongoDB docs to DashboardRecord objects
        records: List[DashboardRecord] = []
        for doc in records_raw:
            records.append(
                DashboardRecord(
                    age=doc.get("age", 0),
                    bmi=doc.get("bmi", 0),
                    gmd_result=doc.get("gmd_result", 0),
                    risk_result=doc.get("risk_result", "Unknown"),
                    date=doc.get("date", datetime.utcnow()),
                )
            )

        total = len(records)

        bmi_values = [r.bmi for r in records]
        average_bmi = sum(bmi_values) / total if total > 0 else 0.0

        high_risk_count = sum(1 for r in records if "high" in r.risk_result.lower())
        gdm_negative_count = sum(1 for r in records if r.gmd_result == 0)

        # For charts we want chronological order (oldest first)
        chronological = list(reversed(records))

        bmi_history = [r.bmi for r in chronological]
        risk_history = [r.risk_result for r in chronological]
        dates = [r.date for r in chronological]

        recent_items = [
            DashboardItem(
                date=r.date,
                bmi=r.bmi,
                gmd_result=r.gmd_result,
                risk_result=r.risk_result,
            )
            for r in records[:6]
        ]

        return DashboardSummary(
            total_assessments=total,
            average_bmi=average_bmi,
            high_risk_count=high_risk_count,
            gdm_negative_count=gdm_negative_count,
            bmi_history=bmi_history,
            risk_history=risk_history,
            dates=dates,
            recent=recent_items,
        )

    async def add_record(self, user_id: str, record_data: Dict[str, Any]) -> None:
        """
        Add a record from the frontend POST endpoint.
        """
        db = get_db()
        doc = {
            "user_id": user_id,
            "age": record_data.get("age", 0),
            "bmi": record_data.get("bmi", 0),
            "gmd_result": record_data.get("gmd_result", 0),
            "risk_result": record_data.get("risk_result", "Unknown"),
            "date": datetime.fromisoformat(record_data["date"].replace("Z", "+00:00"))
            if isinstance(record_data.get("date"), str)
            else datetime.utcnow(),
        }
        await db["predictions"].insert_one(doc)

    async def get_history_for_user(self, user_id: str) -> List[Dict[str, Any]]:
        """
        Get all prediction history for a user, formatted for frontend.
        """
        db = get_db()
        cursor = db["predictions"].find({"user_id": user_id}).sort("date", -1)
        records_raw = await cursor.to_list(length=100)

        history = []
        for doc in records_raw:
            history.append({
                "id": str(doc.get("_id", "")),
                "date": doc.get("date", datetime.utcnow()).isoformat(),
                "age": doc.get("age", 0),
                "bmi": doc.get("bmi", 0),
                "gmdResult": doc.get("gmd_result", 0),
                "riskResult": doc.get("risk_result", "Unknown"),
            })
        return history

    async def clear_history_for_user(self, user_id: str) -> int:
        """
        Clear all prediction history for a user.
        Returns the count of deleted records.
        """
        db = get_db()
        result = await db["predictions"].delete_many({"user_id": user_id})
        return result.deleted_count


dashboard_service = DashboardService()
