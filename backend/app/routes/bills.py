from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/bills", tags=["demo bills"])

_DEMO_BILLS = {
    "electricity": {
        "utility": "Electricity",
        "consumer_id": "DEMO-1001",
        "amount": 846.50,
        "due_date": "2026-12-15",
        "status": "Sample bill",
    },
    "water": {
        "utility": "Water",
        "consumer_id": "DEMO-2001",
        "amount": 312.00,
        "due_date": "2026-12-20",
        "status": "Sample bill",
    },
}


@router.get("/{utility}/{consumer_id}")
def lookup_bill(utility: str, consumer_id: str) -> dict[str, str | float | bool]:
    if utility not in _DEMO_BILLS:
        raise HTTPException(status_code=404, detail="Choose electricity or water for the demo lookup.")
    bill = _DEMO_BILLS[utility].copy()
    bill["consumer_id"] = consumer_id.strip() or bill["consumer_id"]
    bill["simulated"] = True
    return bill
