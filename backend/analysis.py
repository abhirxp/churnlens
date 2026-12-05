"""Pure Python ML & SQLite data analysis module for ChurnLens (no FastAPI imports)."""

from __future__ import annotations

import io
import os
import sqlite3
from contextlib import contextmanager
from typing import Any, Dict, Iterator, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "churn_data.db")

REQUIRED_COLUMNS = [
    "customer_id",
    "tenure_months",
    "monthly_spend",
    "support_tickets",
    "contract_type",
    "days_since_last_activity",
    "churned",
]

VALID_CONTRACTS = ("Monthly", "Quarterly", "Annual")

CONTRACT_ALIASES = {
    "monthly": "Monthly",
    "month-to-month": "Monthly",
    "month to month": "Monthly",
    "m2m": "Monthly",
    "quarterly": "Quarterly",
    "quarter": "Quarterly",
    "3 months": "Quarterly",
    "3-month": "Quarterly",
    "annual": "Annual",
    "annually": "Annual",
    "yearly": "Annual",
    "year": "Annual",
    "one year": "Annual",
    "one-year": "Annual",
    "1 year": "Annual",
    "1-year": "Annual",
    "two year": "Annual",
    "two-year": "Annual",
    "2 year": "Annual",
    "2-year": "Annual",
}

FEATURE_COLUMNS = [
    "tenure_months",
    "monthly_spend",
    "support_tickets",
    "days_since_last_activity",
    "contract_monthly",
    "contract_quarterly",
    "contract_annual",
]


@contextmanager
def get_connection(db_path: str = DB_PATH) -> Iterator[sqlite3.Connection]:
    """Create a SQLite connection with row factory, ensure schema exists, and close on exit."""
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS customers (
                customer_id TEXT PRIMARY KEY,
                tenure_months INTEGER NOT NULL,
                monthly_spend REAL NOT NULL,
                support_tickets INTEGER NOT NULL,
                contract_type TEXT NOT NULL,
                days_since_last_activity INTEGER NOT NULL,
                churned INTEGER NOT NULL
            )
            """
        )
        conn.commit()
        yield conn
    finally:
        conn.close()


def fetch_dataframe(db_path: str = DB_PATH) -> pd.DataFrame:
    """Load all customer records from SQLite into a DataFrame."""
    with get_connection(db_path) as conn:
        df = pd.read_sql_query(
            """
            SELECT customer_id, tenure_months, monthly_spend, support_tickets,
                   contract_type, days_since_last_activity, churned
            FROM customers
            ORDER BY rowid ASC
            """,
            conn,
        )
    return df


def fetch_recent_customers(limit: int = 5, db_path: str = DB_PATH) -> List[Dict[str, Any]]:
    """Return the most recently inserted/updated customer records."""
    with get_connection(db_path) as conn:
        rows = conn.execute(
            """
            SELECT customer_id, tenure_months, monthly_spend, support_tickets,
                   contract_type, days_since_last_activity, churned
            FROM customers
            ORDER BY rowid DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(r) for r in rows]


def clear_all_data(db_path: str = DB_PATH) -> int:
    """Delete all customer records from SQLite and return removed count."""
    with get_connection(db_path) as conn:
        cur = conn.execute("SELECT COUNT(*) FROM customers")
        count = int(cur.fetchone()[0])
        conn.execute("DELETE FROM customers")
        conn.commit()
    return count


def validate_customer_record(record: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and normalize a single customer payload."""
    cid = str(record.get("customer_id", "")).strip()
    if not cid:
        raise ValueError("customer_id is required and cannot be empty.")

    try:
        tenure = int(float(record["tenure_months"]))
    except (KeyError, TypeError, ValueError):
        raise ValueError("tenure_months must be a valid non-negative integer.")
    if tenure < 0:
        raise ValueError("tenure_months cannot be negative.")

    try:
        spend = float(record["monthly_spend"])
    except (KeyError, TypeError, ValueError):
        raise ValueError("monthly_spend must be a valid non-negative number.")
    if spend < 0:
        raise ValueError("monthly_spend cannot be negative.")

    try:
        tickets = int(float(record["support_tickets"]))
    except (KeyError, TypeError, ValueError):
        raise ValueError("support_tickets must be a valid non-negative integer.")
    if tickets < 0:
        raise ValueError("support_tickets cannot be negative.")

    contract_raw = str(record.get("contract_type", "")).strip().lower()
    if contract_raw not in CONTRACT_ALIASES:
        raise ValueError(
            "contract_type must be Monthly (or Month-to-Month), Quarterly, or Annual (or One-Year / Two-Year)."
        )
    contract = CONTRACT_ALIASES[contract_raw]

    try:
        days = int(float(record["days_since_last_activity"]))
    except (KeyError, TypeError, ValueError):
        raise ValueError("days_since_last_activity must be a valid non-negative integer.")
    if days < 0:
        raise ValueError("days_since_last_activity cannot be negative.")

    try:
        churned = int(float(record["churned"]))
    except (KeyError, TypeError, ValueError):
        raise ValueError("churned must be 0 (Active) or 1 (Churned).")
    if churned not in (0, 1):
        raise ValueError("churned must be 0 (Active) or 1 (Churned).")

    return {
        "customer_id": cid,
        "tenure_months": tenure,
        "monthly_spend": round(spend, 2),
        "support_tickets": tickets,
        "contract_type": contract,
        "days_since_last_activity": days,
        "churned": churned,
    }


def upsert_customer(record: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    """Validate and insert or replace a single customer record in SQLite."""
    clean = validate_customer_record(record)
    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO customers (
                customer_id, tenure_months, monthly_spend, support_tickets,
                contract_type, days_since_last_activity, churned
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                clean["customer_id"],
                clean["tenure_months"],
                clean["monthly_spend"],
                clean["support_tickets"],
                clean["contract_type"],
                clean["days_since_last_activity"],
                clean["churned"],
            ),
        )
        conn.commit()
    return clean


def validate_and_normalize_df(df: pd.DataFrame) -> pd.DataFrame:
    """Validate uploaded DataFrame schema, types, and value ranges."""
    if df is None or df.empty:
        raise ValueError("The uploaded file contains no rows.")

    normalized_cols = {col: str(col).strip().lower() for col in df.columns}
    df = df.rename(columns=normalized_cols)

    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing:
        raise ValueError(
            f"Missing required column(s): {', '.join(missing)}. "
            f"Expected columns: {', '.join(REQUIRED_COLUMNS)}."
        )

    df = df[REQUIRED_COLUMNS].copy()

    # Check customer_id
    if df["customer_id"].isna().any():
        bad_rows = (df.index[df["customer_id"].isna()] + 2).tolist()[:5]
        raise ValueError(f"Empty customer_id found at spreadsheet row(s): {bad_rows}.")
    df["customer_id"] = df["customer_id"].astype(str).str.strip()
    if (df["customer_id"] == "").any():
        raise ValueError("customer_id cannot be blank.")

    # Normalize & validate contract_type
    df["contract_type"] = df["contract_type"].astype(str).str.strip().str.lower().map(CONTRACT_ALIASES)
    if df["contract_type"].isna().any():
        bad_rows = (df.index[df["contract_type"].isna()] + 2).tolist()[:5]
        raise ValueError(
            f"Invalid contract_type at row(s) {bad_rows}. "
            "Allowed values: Monthly (Month-to-Month), Quarterly, or Annual (One-Year / Two-Year)."
        )

    # Normalize string boolean/label churned values if provided (Yes/No, True/False, Active/Churned)
    churn_str = df["churned"].astype(str).str.strip().str.lower()
    churn_alias = {
        "yes": 1,
        "true": 1,
        "churned": 1,
        "1": 1,
        "1.0": 1,
        "no": 0,
        "false": 0,
        "active": 0,
        "0": 0,
        "0.0": 0,
    }
    mapped_churn = churn_str.map(churn_alias)
    if mapped_churn.notna().all():
        df["churned"] = mapped_churn

    # Validate numeric fields
    numeric_int_cols = ["tenure_months", "support_tickets", "days_since_last_activity"]
    for col in numeric_int_cols + ["monthly_spend", "churned"]:
        coerced = pd.to_numeric(df[col], errors="coerce")
        if coerced.isna().any():
            bad_rows = (df.index[coerced.isna()] + 2).tolist()[:5]
            raise ValueError(f"Non-numeric or missing value in '{col}' at row(s): {bad_rows}.")
        df[col] = coerced

    for col in ["tenure_months", "monthly_spend", "support_tickets", "days_since_last_activity"]:
        if (df[col] < 0).any():
            bad_rows = (df.index[df[col] < 0] + 2).tolist()[:5]
            raise ValueError(f"Negative value in '{col}' at row(s): {bad_rows}.")

    if not df["churned"].isin([0, 1]).all():
        bad_rows = (df.index[~df["churned"].isin([0, 1])] + 2).tolist()[:5]
        raise ValueError(f"Invalid 'churned' value at row(s) {bad_rows}. Must be 0 or 1.")

    for col in numeric_int_cols + ["churned"]:
        df[col] = df[col].round().astype(int)
    df["monthly_spend"] = df["monthly_spend"].astype(float).round(2)

    df = df.drop_duplicates(subset=["customer_id"], keep="last").reset_index(drop=True)
    return df


def import_dataframe(
    df: pd.DataFrame, mode: str = "replace", db_path: str = DB_PATH
) -> Dict[str, Any]:
    """Validate and persist a DataFrame to SQLite in replace or append mode."""
    if mode not in ("replace", "append"):
        raise ValueError("Import mode must be 'replace' or 'append'.")

    clean_df = validate_and_normalize_df(df)
    rows = list(clean_df.itertuples(index=False, name=None))

    with get_connection(db_path) as conn:
        if mode == "replace":
            conn.execute("DELETE FROM customers")
        conn.executemany(
            """
            INSERT OR REPLACE INTO customers (
                customer_id, tenure_months, monthly_spend, support_tickets,
                contract_type, days_since_last_activity, churned
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            rows,
        )
        conn.commit()
        total_count = int(conn.execute("SELECT COUNT(*) FROM customers").fetchone()[0])

    return {
        "imported_rows": len(rows),
        "total_rows": total_count,
        "mode": mode,
    }


def parse_uploaded_file(file_bytes: bytes, filename: str) -> pd.DataFrame:
    """Read an uploaded CSV or Excel file into a pandas DataFrame."""
    ext = os.path.splitext(filename.lower())[1]
    buf = io.BytesIO(file_bytes)
    if ext == ".csv":
        try:
            return pd.read_csv(buf)
        except Exception as exc:
            raise ValueError(f"Could not parse CSV file: {exc}") from exc
    if ext in (".xlsx", ".xls"):
        try:
            return pd.read_excel(buf, engine="openpyxl")
        except Exception as exc:
            raise ValueError(f"Could not parse Excel file: {exc}") from exc
    raise ValueError("Unsupported file format. Please upload a .csv or .xlsx file.")


def generate_demo_dataset(n_rows: int = 120, seed: int = 42) -> pd.DataFrame:
    """Generate a realistic 120-row SaaS customer churn dataset in INR."""
    rng = np.random.default_rng(seed)

    contracts = rng.choice(["Monthly", "Quarterly", "Annual"], size=n_rows, p=[0.45, 0.30, 0.25])
    tenure = np.where(
        contracts == "Monthly",
        rng.integers(1, 24, size=n_rows),
        np.where(contracts == "Quarterly", rng.integers(3, 36, size=n_rows), rng.integers(6, 48, size=n_rows)),
    )

    base_spend = np.where(
        contracts == "Monthly",
        rng.normal(2400, 900, size=n_rows),
        np.where(contracts == "Quarterly", rng.normal(4200, 1400, size=n_rows), rng.normal(6800, 2100, size=n_rows)),
    )
    monthly_spend = np.clip(np.round(base_spend / 50) * 50, 499, 14999).astype(float)

    support_tickets = rng.poisson(lam=1.9, size=n_rows)
    support_tickets = np.clip(support_tickets, 0, 9)

    days_inactive = rng.integers(1, 60, size=n_rows)

    # Underlying churn propensity score tuned for clean RF boundary + realistic at-risk active accounts
    logit = (
        -2.75
        + 1.35 * (contracts == "Monthly")
        + 0.35 * (contracts == "Quarterly")
        - 0.45 * (contracts == "Annual")
        + 0.065 * days_inactive
        + 0.55 * support_tickets
        - 0.08 * tenure
        - 0.00003 * monthly_spend
    )
    probs = 1.0 / (1.0 + np.exp(-logit))
    churned = (probs >= 0.52).astype(int)

    # Mark a realistic subset of high-propensity accounts as still Active (churned=0)
    # representing current customers exhibiting strong churn signals before cancellation.
    high_prop_idx = np.where((churned == 1) & (probs >= 0.64))[0]
    if len(high_prop_idx) > 6:
        active_at_risk = rng.choice(high_prop_idx, size=min(8, len(high_prop_idx) // 3), replace=False)
        churned[active_at_risk] = 0

    customer_ids = [f"CUST-{1001 + i}" for i in range(n_rows)]

    return pd.DataFrame(
        {
            "customer_id": customer_ids,
            "tenure_months": tenure.astype(int),
            "monthly_spend": monthly_spend,
            "support_tickets": support_tickets.astype(int),
            "contract_type": contracts,
            "days_since_last_activity": days_inactive.astype(int),
            "churned": churned,
        }
    )


def load_demo_dataset(db_path: str = DB_PATH) -> Dict[str, Any]:
    """Generate the 120-row demo dataset and load it into SQLite."""
    df = generate_demo_dataset(n_rows=120, seed=42)
    return import_dataframe(df, mode="replace", db_path=db_path)


def generate_sample_template_bytes() -> bytes:
    """Create a 10-row sample Excel (.xlsx) template matching the required schema."""
    sample = generate_demo_dataset(n_rows=10, seed=7)
    sample["customer_id"] = [f"SAMPLE-{101 + i}" for i in range(10)]
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as writer:
        sample.to_excel(writer, index=False, sheet_name="Customers")
    return buf.getvalue()


def _build_feature_matrix(df: pd.DataFrame) -> pd.DataFrame:
    """Encode customer features into the fixed model feature matrix."""
    features = pd.DataFrame(index=df.index)
    features["tenure_months"] = df["tenure_months"].astype(float)
    features["monthly_spend"] = df["monthly_spend"].astype(float)
    features["support_tickets"] = df["support_tickets"].astype(float)
    features["days_since_last_activity"] = df["days_since_last_activity"].astype(float)
    features["contract_monthly"] = (df["contract_type"] == "Monthly").astype(float)
    features["contract_quarterly"] = (df["contract_type"] == "Quarterly").astype(float)
    features["contract_annual"] = (df["contract_type"] == "Annual").astype(float)
    return features[FEATURE_COLUMNS]


def _heuristic_churn_probability(row: Dict[str, Any]) -> float:
    """Fallback probability when dataset has <10 rows or single class."""
    score = 0.20
    if row["contract_type"] == "Monthly":
        score += 0.24
    elif row["contract_type"] == "Quarterly":
        score += 0.08
    else:
        score -= 0.08

    score += min(float(row["days_since_last_activity"]) / 80.0, 0.30)
    score += min(float(row["support_tickets"]) * 0.06, 0.25)
    score -= min(float(row["tenure_months"]) * 0.008, 0.18)
    return round(float(np.clip(score, 0.03, 0.96)) * 100.0, 1)


def _risk_tier(prob_pct: float) -> str:
    """Map churn probability percentage to Risk Tier label."""
    if prob_pct >= 50.0:
        return "High"
    if prob_pct >= 25.0:
        return "Medium"
    return "Low"


def train_churn_model(
    df: pd.DataFrame,
) -> Tuple[Optional[RandomForestClassifier], Optional[float], List[Dict[str, Any]]]:
    """
    Train RandomForestClassifier when >=10 rows and both classes exist.
    Runs 80/20 stratified split for test accuracy when >=20 rows (and >=2 per class).
    Returns (fitted_model, test_accuracy_pct, feature_importances_list).
    """
    if len(df) < 10 or df["churned"].nunique() < 2:
        return None, None, []

    X = _build_feature_matrix(df)
    y = df["churned"].astype(int)

    test_accuracy: Optional[float] = None
    class_counts = y.value_counts()
    if len(df) >= 20 and int(class_counts.min()) >= 2:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        eval_clf = RandomForestClassifier(
            n_estimators=100, max_depth=6, random_state=42
        )
        eval_clf.fit(X_train, y_train)
        preds = eval_clf.predict(X_test)
        test_accuracy = round(float(accuracy_score(y_test, preds)) * 100.0, 1)

    full_clf = RandomForestClassifier(
        n_estimators=100, max_depth=6, random_state=42
    )
    full_clf.fit(X, y)

    raw_imp = {k: float(v) for k, v in zip(FEATURE_COLUMNS, full_clf.feature_importances_)}
    grouped = [
        {"feature": "Days Since Activity", "importance": round(float(raw_imp["days_since_last_activity"]) * 100.0, 1)},
        {"feature": "Support Tickets", "importance": round(float(raw_imp["support_tickets"]) * 100.0, 1)},
        {"feature": "Tenure (Months)", "importance": round(float(raw_imp["tenure_months"]) * 100.0, 1)},
        {"feature": "Monthly Spend (₹)", "importance": round(float(raw_imp["monthly_spend"]) * 100.0, 1)},
        {
            "feature": "Contract Type",
            "importance": round(
                float(raw_imp["contract_monthly"] + raw_imp["contract_quarterly"] + raw_imp["contract_annual"]) * 100.0,
                1,
            ),
        },
    ]
    grouped.sort(key=lambda item: item["importance"], reverse=True)

    return full_clf, test_accuracy, grouped


def get_status_summary(db_path: str = DB_PATH) -> Dict[str, Any]:
    """Return quick status metadata about SQLite records and model readiness."""
    df = fetch_dataframe(db_path)
    total = len(df)
    if total == 0:
        return {
            "total_customers": 0,
            "active_customers": 0,
            "churned_customers": 0,
            "model_trained": False,
            "test_accuracy": None,
        }
    churned = int((df["churned"] == 1).sum())
    active = int((df["churned"] == 0).sum())
    clf, test_acc, _ = train_churn_model(df)
    return {
        "total_customers": total,
        "active_customers": active,
        "churned_customers": churned,
        "model_trained": clf is not None,
        "test_accuracy": test_acc,
    }


def _build_retention_offer(row: Dict[str, Any], prob: float) -> Dict[str, str]:
    """Generate an AI-guided personalized retention offer and outreach scripts for a customer."""
    cid = row["customer_id"]
    contract = row["contract_type"]
    spend = int(round(float(row["monthly_spend"])))
    tickets = int(row["support_tickets"])
    days_inactive = int(row["days_since_last_activity"])
    tenure = int(row["tenure_months"])

    if tickets >= 3:
        offer = "Priority Support Escalation + 1-Month Credit"
        perk = "a dedicated Customer Success escalation to resolve your open tickets plus 1 complimentary month"
    elif contract == "Monthly" and prob >= 40.0:
        offer = "20% Off Annual Plan Lock-In"
        perk = "an exclusive 20% discount when switching from Monthly to an Annual plan"
    elif contract == "Quarterly" and prob >= 35.0:
        offer = "15% Annual Upgrade Bonus + Free Onboarding"
        perk = "15% off an Annual upgrade along with a complimentary team training session"
    elif days_inactive >= 25:
        offer = "15% Re-Engagement Credit + 1-on-1 Review"
        perk = "a 15% loyalty credit on your next invoice and a 15-minute workflow optimization session"
    elif tenure <= 6:
        offer = "Guided Success Check-In + 10% Loyalty Perk"
        perk = "a personalized onboarding check-in and 10% off your next billing cycle"
    else:
        offer = "VIP Loyalty Review + Expansion Credit"
        perk = "priority feature access and a ₹500 loyalty credit on your next renewal"

    whatsapp_script = (
        f"Hi {cid} team! This is your Success Manager from ChurnLens. "
        f"We noticed your {contract} plan (₹{spend:,}/mo) and wanted to share {perk}. "
        f"Reply 'YES' if you'd like me to apply this directly to your account today!"
    )
    email_subject = f"Exclusive retention offer for {cid}: {offer}"
    email_body = (
        f"Hi {cid} Team,\n\n"
        f"Thank you for being with us for {tenure} month(s) on the {contract} plan (₹{spend:,}/mo).\n\n"
        f"To make sure you're getting maximum value, we'd love to offer you {perk}.\n\n"
        f"Let us know a convenient time for a quick 15-minute check-in, or simply reply to claim this offer.\n\n"
        f"Best regards,\nCustomer Success Team"
    )
    return {
        "retention_offer": offer,
        "whatsapp_script": whatsapp_script,
        "email_subject": email_subject,
        "email_body": email_body,
    }


def score_active_customers(
    df: pd.DataFrame, clf: Optional[RandomForestClassifier]
) -> List[Dict[str, Any]]:
    """Score all active (churned == 0) customers and sort by highest churn risk."""
    active_df = df[df["churned"] == 0].copy()
    if active_df.empty:
        return []

    if clf is not None:
        X_active = _build_feature_matrix(active_df)
        probs = clf.predict_proba(X_active)[:, 1] * 100.0
        active_df["churn_risk"] = np.round(probs, 1)
    else:
        active_df["churn_risk"] = [
            _heuristic_churn_probability(row)
            for row in active_df.to_dict(orient="records")
        ]

    active_df = active_df.sort_values(by=["churn_risk", "monthly_spend"], ascending=[False, False])
    results: List[Dict[str, Any]] = []
    for row in active_df.to_dict(orient="records"):
        prob = float(row["churn_risk"])
        offer_bundle = _build_retention_offer(row, prob)
        results.append(
            {
                "customer_id": row["customer_id"],
                "tenure_months": int(row["tenure_months"]),
                "monthly_spend": round(float(row["monthly_spend"]), 2),
                "support_tickets": int(row["support_tickets"]),
                "contract_type": row["contract_type"],
                "days_since_last_activity": int(row["days_since_last_activity"]),
                "churn_risk": prob,
                "risk_tier": _risk_tier(prob),
                **offer_bundle,
            }
        )
    return results


def compute_analytics(db_path: str = DB_PATH) -> Dict[str, Any]:
    """Compute KPIs, ML metrics, chart datasets, and scored high-risk customers."""
    df = fetch_dataframe(db_path)
    total = len(df)

    if total == 0:
        return {
            "total_customers": 0,
            "active_customers": 0,
            "churned_customers": 0,
            "overall_churn_rate": 0.0,
            "monthly_revenue_at_risk": 0.0,
            "avg_tenure": 0.0,
            "model_trained": False,
            "test_accuracy": None,
            "contract_breakdown": [],
            "feature_importances": [],
            "scatter_data": [],
            "high_risk_customers": [],
        }

    clf, test_accuracy, feature_importances = train_churn_model(df)
    scored_active = score_active_customers(df, clf)

    churned_count = int((df["churned"] == 1).sum())
    active_count = int((df["churned"] == 0).sum())
    churn_rate = round((churned_count / total) * 100.0, 1)
    avg_tenure = round(float(df["tenure_months"].mean()), 1)

    revenue_at_risk = round(
        sum(c["monthly_spend"] for c in scored_active if c["churn_risk"] >= 50.0),
        2,
    )

    contract_breakdown: List[Dict[str, Any]] = []
    for c_type in VALID_CONTRACTS:
        sub = df[df["contract_type"] == c_type]
        c_total = int(len(sub))
        c_churned = int((sub["churned"] == 1).sum()) if c_total > 0 else 0
        c_active = c_total - c_churned
        c_rate = round((c_churned / c_total) * 100.0, 1) if c_total > 0 else 0.0
        contract_breakdown.append(
            {
                "contract_type": c_type,
                "total": c_total,
                "active": c_active,
                "churned": c_churned,
                "churn_rate": c_rate,
            }
        )

    scatter_data = [
        {
            "customer_id": row["customer_id"],
            "tenure_months": int(row["tenure_months"]),
            "monthly_spend": round(float(row["monthly_spend"]), 2),
            "support_tickets": int(row["support_tickets"]),
            "contract_type": row["contract_type"],
            "days_since_last_activity": int(row["days_since_last_activity"]),
            "churned": int(row["churned"]),
            "status": "Churned" if int(row["churned"]) == 1 else "Active",
        }
        for row in df.to_dict(orient="records")
    ]

    return {
        "total_customers": total,
        "active_customers": active_count,
        "churned_customers": churned_count,
        "overall_churn_rate": churn_rate,
        "monthly_revenue_at_risk": revenue_at_risk,
        "avg_tenure": avg_tenure,
        "model_trained": clf is not None,
        "test_accuracy": test_accuracy,
        "contract_breakdown": contract_breakdown,
        "feature_importances": feature_importances,
        "scatter_data": scatter_data,
        "high_risk_customers": scored_active,
    }


def predict_what_if(payload: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    """Predict churn probability and retention recommendation for a hypothetical customer."""
    contract_raw = str(payload.get("contract_type", "Monthly")).strip().lower()
    if contract_raw not in CONTRACT_ALIASES:
        raise ValueError("contract_type must be Monthly, Quarterly, or Annual.")
    contract = CONTRACT_ALIASES[contract_raw]

    tenure = max(0, int(float(payload.get("tenure_months", 1))))
    spend = max(0.0, float(payload.get("monthly_spend", 0.0)))
    tickets = max(0, int(float(payload.get("support_tickets", 0))))
    days_inactive = max(0, int(float(payload.get("days_since_last_activity", 0))))

    row_dict = {
        "tenure_months": tenure,
        "monthly_spend": spend,
        "support_tickets": tickets,
        "contract_type": contract,
        "days_since_last_activity": days_inactive,
    }

    df = fetch_dataframe(db_path)
    clf, _, _ = train_churn_model(df)

    if clf is not None:
        X_one = _build_feature_matrix(pd.DataFrame([row_dict]))
        prob_pct = round(float(clf.predict_proba(X_one)[0, 1]) * 100.0, 1)
        model_trained = True
    else:
        prob_pct = _heuristic_churn_probability(row_dict)
        model_trained = False

    tier = _risk_tier(prob_pct)

    # Actionable tailored recommendations
    reasons: List[str] = []
    if contract == "Monthly":
        reasons.append("offer an Annual or Quarterly plan migration discount (15–20% off)")
    if days_inactive >= 25:
        reasons.append("trigger an automated re-engagement campaign and product check-in")
    if tickets >= 3:
        reasons.append("assign a dedicated customer success escalation to resolve open friction")
    if tenure <= 6:
        reasons.append("schedule a guided onboarding milestone review")

    if tier == "High":
        action_lead = "Immediate Retention Intervention Recommended:"
        if not reasons:
            reasons.append("schedule an executive account review and offer a loyalty credit")
        recommendation = f"{action_lead} " + "; ".join(reasons).capitalize() + "."
    elif tier == "Medium":
        action_lead = "Proactive Outreach Suggested:"
        if not reasons:
            reasons.append("share targeted feature adoption tips and monitor usage weekly")
        recommendation = f"{action_lead} " + "; ".join(reasons).capitalize() + "."
    else:
        recommendation = (
            "Healthy Retention Profile: Maintain regular value check-ins and consider "
            "inviting this customer to referral or expansion programs."
        )

    return {
        "churn_probability": prob_pct,
        "risk_tier": tier,
        "model_trained": model_trained,
        "recommendation": recommendation,
    }


def export_data_bytes(
    fmt: str = "xlsx",
    scope: str = "all",
    min_risk: float = 0.0,
    contract_type: str = "All",
    db_path: str = DB_PATH,
) -> Tuple[bytes, str, str]:
    """
    Export customer data or scored high-risk active customers to Excel (.xlsx) or CSV.
    Returns (file_bytes, media_type, filename).
    """
    df = fetch_dataframe(db_path)
    if scope in ("high_risk", "campaign"):
        clf, _, _ = train_churn_model(df)
        scored = score_active_customers(df, clf)
        filtered = [
            row
            for row in scored
            if row["churn_risk"] >= min_risk
            and (contract_type == "All" or row["contract_type"] == contract_type)
        ]
        if scope == "high_risk":
            cols = [
                "customer_id",
                "tenure_months",
                "monthly_spend",
                "support_tickets",
                "contract_type",
                "days_since_last_activity",
                "churn_risk",
                "risk_tier",
            ]
            base_name = "churnlens_high_risk_customers"
        else:
            cols = [
                "customer_id",
                "contract_type",
                "tenure_months",
                "monthly_spend",
                "churn_risk",
                "risk_tier",
                "retention_offer",
                "whatsapp_script",
                "email_subject",
                "email_body",
            ]
            base_name = "churnlens_offer_campaign"

        export_df = pd.DataFrame(filtered)
        if export_df.empty:
            export_df = pd.DataFrame(columns=cols)
        else:
            export_df = export_df[cols]
    else:
        export_df = df
        base_name = "churnlens_customers"

    if fmt.lower() == "csv":
        csv_bytes = export_df.to_csv(index=False).encode("utf-8-sig")
        return csv_bytes, "text/csv", f"{base_name}.csv"

    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as writer:
        export_df.to_excel(writer, index=False, sheet_name="ChurnLens")
    return (
        buf.getvalue(),
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        f"{base_name}.xlsx",
    )
