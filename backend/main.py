"""FastAPI server for ChurnLens."""

from typing import Literal, Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

import analysis

app = FastAPI(title="ChurnLens API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CustomerPayload(BaseModel):
    customer_id: str = Field(..., min_length=1)
    tenure_months: int = Field(..., ge=0)
    monthly_spend: float = Field(..., ge=0)
    support_tickets: int = Field(..., ge=0)
    contract_type: str
    days_since_last_activity: int = Field(..., ge=0)
    churned: int = Field(..., ge=0, le=1)


class PredictPayload(BaseModel):
    tenure_months: int = Field(..., ge=0)
    monthly_spend: float = Field(..., ge=0)
    support_tickets: int = Field(..., ge=0)
    contract_type: str
    days_since_last_activity: int = Field(..., ge=0)


@app.get("/")
@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ChurnLens API", "docs": "/docs"}


@app.get("/api/status")
def get_status():
    return analysis.get_status_summary()


@app.post("/api/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    mode: Literal["replace", "append"] = Form("replace"),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected.")
    try:
        raw_bytes = await file.read()
        df = analysis.parse_uploaded_file(raw_bytes, file.filename)
        result = analysis.import_dataframe(df, mode=mode)
        return {"status": "ok", **result}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process upload: {exc}") from exc


@app.post("/api/demo")
def load_demo():
    try:
        result = analysis.load_demo_dataset()
        return {"status": "ok", **result}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to load demo dataset: {exc}") from exc


@app.get("/api/template")
def download_template():
    content = analysis.generate_sample_template_bytes()
    return Response(
        content=content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": 'attachment; filename="churnlens_sample_template.xlsx"'
        },
    )


@app.get("/api/export")
def export_data(
    format: Literal["xlsx", "csv"] = Query("xlsx"),
    scope: Literal["all", "high_risk", "campaign"] = Query("all"),
    min_risk: float = Query(0.0, ge=0.0, le=100.0),
    contract_type: str = Query("All"),
):
    content, media_type, filename = analysis.export_data_bytes(
        fmt=format,
        scope=scope,
        min_risk=min_risk,
        contract_type=contract_type,
    )
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/api/customers")
def list_customers(limit_recent: int = Query(5, ge=1, le=50)):
    df = analysis.fetch_dataframe()
    customers = df.to_dict(orient="records")
    recent = analysis.fetch_recent_customers(limit=limit_recent)
    return {
        "total": len(customers),
        "customers": customers,
        "recent": recent,
    }


@app.post("/api/customers")
def save_customer(payload: CustomerPayload):
    try:
        saved = analysis.upsert_customer(payload.model_dump())
        status = analysis.get_status_summary()
        return {"status": "ok", "customer": saved, **status}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/analytics")
def get_analytics():
    return analysis.compute_analytics()


@app.post("/api/predict")
def predict_churn(payload: PredictPayload):
    try:
        return analysis.predict_what_if(payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/clear")
@app.delete("/api/clear")
def clear_data():
    removed = analysis.clear_all_data()
    return {"status": "ok", "removed": removed, "total_customers": 0}
