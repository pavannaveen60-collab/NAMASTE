from collections.abc import Generator
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.database import normalize_database_url
from app.main import app


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db() -> Generator[Session, None, None]:
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    try:
        yield test_client
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def test_complaint_requires_location_and_generates_tracking_id(client: TestClient) -> None:
    response = client.post(
        "/api/complaints",
        json={
            "category": "garbage",
            "description": "Garbage is accumulating near my bus stop.",
            "location": "MG Road bus stop, Bengaluru",
            "language": "en",
            "confirmed": True,
        },
    )
    assert response.status_code == 201
    saved = response.json()
    assert saved["tracking_id"].startswith("NM-")
    assert saved["location"] == "MG Road bus stop, Bengaluru"
    assert client.get("/api/complaints").json()[0]["tracking_id"] == saved["tracking_id"]


def test_complaint_validation_rejects_missing_location(client: TestClient) -> None:
    response = client.post(
        "/api/complaints",
        json={"category": "garbage", "description": "Garbage needs removal", "confirmed": True},
    )
    assert response.status_code == 422


def test_complaint_cannot_be_saved_without_explicit_confirmation(client: TestClient) -> None:
    response = client.post(
        "/api/complaints",
        json={
            "category": "garbage",
            "description": "Garbage is accumulating here.",
            "location": "Near the bus stop",
            "confirmed": False,
        },
    )
    assert response.status_code == 422
    assert client.get("/api/complaints").json() == []


def test_voice_analysis_identifies_kannada_script_and_garbage_intent(client: TestClient) -> None:
    response = client.post(
        "/api/voice/analyze",
        json={"text": "ಕಸದ ರಾಶಿ ಇದೆ", "recognition_language": "en-IN"},
    )
    assert response.status_code == 200
    assert response.json()["language"] == "kn"
    assert response.json()["category"] == "garbage"


@pytest.mark.parametrize(
    ("text", "expected_language"),
    [
        ("कचरा यहाँ जमा हो रहा है", "hi"),
        ("ಕಸದ ರಾಶಿ ಇಲ್ಲಿ ಇದೆ", "kn"),
        ("ఇక్కడ చెత్త పేరుకుపోతోంది", "te"),
    ],
)
def test_voice_analysis_detects_each_supported_indic_script(
    client: TestClient, text: str, expected_language: str
) -> None:
    response = client.post(
        "/api/voice/analyze",
        json={"text": text, "recognition_language": "en-IN"},
    )
    assert response.status_code == 200
    assert response.json()["language"] == expected_language
    assert response.json()["category"] == "garbage"


def test_voice_analysis_marks_multiple_supported_scripts_as_mixed(client: TestClient) -> None:
    response = client.post(
        "/api/voice/analyze",
        json={"text": "garbage कचरा"},
    )
    assert response.status_code == 200
    assert response.json()["language"] == "mixed"


def test_bus_stop_mention_is_not_treated_as_cancellation(client: TestClient) -> None:
    response = client.post(
        "/api/voice/analyze",
        json={
            "text": "There is garbage accumulating near my bus stop.",
            "recognition_language": "en-IN",
        },
    )
    assert response.status_code == 200
    assert response.json()["intent"] == "civic_complaint"
    assert response.json()["category"] == "garbage"


def test_reminders_are_persistent_and_deletable(client: TestClient) -> None:
    created = client.post(
        "/api/reminders",
        json={"title": "Call the water office", "due_at": "2026-12-01T10:00:00+05:30"},
    )
    assert created.status_code == 201
    reminder_id = created.json()["id"]
    assert len(client.get("/api/reminders").json()) == 1
    assert client.delete(f"/api/reminders/{reminder_id}").status_code == 204
    assert client.get("/api/reminders").json() == []


def test_demo_bills_are_explicitly_simulated(client: TestClient) -> None:
    response = client.get("/api/bills/electricity/USER-123")
    assert response.status_code == 200
    assert response.json()["simulated"] is True
    assert response.json()["consumer_id"] == "USER-123"


def test_unknown_reminder_delete_returns_404(client: TestClient) -> None:
    assert client.delete("/api/reminders/999").status_code == 404


@pytest.mark.parametrize(
    ("text", "expected_intent", "expected_category"),
    [
        ("Hello", "greeting", None),
        ("Hi, how are you?", "general_conversation", None),
        ("Good morning", "greeting", None),
        ("I want to book grocery items", "grocery_request", None),
        ("What can you do?", "help", None),
        ("What is a billion?", "general_conversation", None),
        ("I wasted my time", "general_conversation", None),
        ("Water is leaking from a pipe", "civic_complaint", "water_leakage"),
        ("The street lamp is not working", "civic_complaint", "streetlight"),
        ("There are potholes on my road", "civic_complaint", "pothole"),
        ("There is garbage outside my house", "civic_complaint", "garbage"),
        ("Remind me tomorrow", "reminder", None),
        ("Cancel my garbage complaint", "cancel", None),
        ("Tell me something mysterious", "unknown", None),
    ],
)
def test_exact_conversation_and_intent_examples(
    client: TestClient, text: str, expected_intent: str, expected_category: str | None
) -> None:
    response = client.post("/api/voice/analyze", json={"text": text})
    assert response.status_code == 200
    assert response.json()["intent"] == expected_intent
    assert response.json()["category"] == expected_category


@pytest.mark.parametrize(
    ("text", "expected_language"),
    [
        ("नमस्ते", "hi"),
        ("पानी लीक हो रहा है।", "hi"),
        ("सड़क पर गड्ढे हैं।", "hi"),
        ("मुझे याद दिलाओ।", "hi"),
        ("నమస్తే", "te"),
        ("నీళ్లు లీక్ అవుతున్నాయి.", "te"),
        ("వీధి దీపం పనిచేయడం లేదు.", "te"),
        ("నాకు గుర్తు చేయి.", "te"),
        ("ನಮಸ್ಕಾರ", "kn"),
        ("ನೀರು ಸೋರಿಕೆಯಾಗುತ್ತಿದೆ.", "kn"),
        ("ಬೀದಿ ದೀಪ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ.", "kn"),
        ("ನನಗೆ ನೆನಪಿಸಿ.", "kn"),
        ("Hello.", "en"),
        ("Water is leaking.", "en"),
    ],
)
def test_native_language_detection(
    client: TestClient, text: str, expected_language: str
) -> None:
    response = client.post("/api/voice/analyze", json={"text": text})
    assert response.status_code == 200
    assert response.json()["language"] == expected_language


@pytest.mark.parametrize(
    ("text", "expected_language"),
    [
        ("Mere ghar ke paas kachra pada hai.", "hi"),
        ("Neellu leak avutunnayi.", "te"),
        ("Nanna mane hatra neeru baruttide.", "kn"),
    ],
)
def test_romanized_language_detection(client: TestClient, text: str, expected_language: str) -> None:
    response = client.post("/api/voice/analyze", json={"text": text})
    assert response.status_code == 200
    assert response.json()["language"] == expected_language


@pytest.mark.parametrize(
    ("text", "expected_category"),
    [
        ("सड़क पर गड्ढे हैं।", "pothole"),
        ("पानी लीक हो रहा है।", "water_leakage"),
        ("Mere ghar ke paas kachra pada hai.", "garbage"),
        ("Neellu leak avutunnayi.", "water_leakage"),
    ],
)
def test_multilingual_civic_intents(client: TestClient, text: str, expected_category: str) -> None:
    response = client.post("/api/voice/analyze", json={"text": text})
    assert response.status_code == 200
    assert response.json()["intent"] == "civic_complaint"
    assert response.json()["category"] == expected_category


def test_reminder_timezone_is_returned_as_utc_and_sorted(client: TestClient) -> None:
    earlier = client.post(
        "/api/reminders",
        json={"title": "First IST reminder", "due_at": "2099-12-01T10:00:00+05:30"},
    )
    later = client.post(
        "/api/reminders",
        json={"title": "Later UTC reminder", "due_at": "2099-12-01T06:00:00Z"},
    )
    assert earlier.status_code == 201
    assert later.status_code == 201
    assert earlier.json()["due_at"].endswith("Z")
    assert earlier.json()["created_at"].endswith("Z")
    reminders = client.get("/api/reminders").json()
    assert [item["title"] for item in reminders] == ["First IST reminder", "Later UTC reminder"]


def test_reminder_rejects_naive_and_past_due_times(client: TestClient) -> None:
    naive = client.post("/api/reminders", json={"title": "Naive", "due_at": "2099-12-01T10:00:00"})
    past = client.post("/api/reminders", json={"title": "Past", "due_at": "2020-01-01T10:00:00Z"})
    blank = client.post("/api/reminders", json={"title": "   ", "due_at": "2099-12-01T10:00:00Z"})
    assert naive.status_code == 422
    assert past.status_code == 422
    assert blank.status_code == 422


def test_blank_complaint_fields_and_extra_fields_are_rejected(client: TestClient) -> None:
    blank = client.post(
        "/api/complaints",
        json={"category": "garbage", "description": "   ", "location": "  ", "confirmed": True},
    )
    extra = client.post(
        "/api/complaints",
        json={
            "category": "garbage",
            "description": "Garbage is accumulating near the stop.",
            "location": "MG Road",
            "confirmed": True,
            "unexpected": "value",
        },
    )
    assert blank.status_code == 422
    assert extra.status_code == 422


def test_complaint_lookup_by_tracking_id_and_status(client: TestClient) -> None:
    created = client.post(
        "/api/complaints",
        json={
            "category": "pothole",
            "description": "A pothole is blocking the road.",
            "location": "Main Road",
            "confirmed": True,
        },
    )
    tracking_id = created.json()["tracking_id"]
    found = client.get(f"/api/complaints/{tracking_id}")
    missing = client.get("/api/complaints/NM-NOTFOUND")
    assert found.status_code == 200
    assert found.json()["status"] == "recorded"
    assert missing.status_code == 404


def test_invalid_reminder_ids_do_not_cause_server_errors(client: TestClient) -> None:
    assert client.delete("/api/reminders/999999999999999999999").status_code == 422


@pytest.mark.parametrize(
    ("configured_url", "normalized_url"),
    [
        ("postgres://user:pass@host/db", "postgresql+psycopg://user:pass@host/db"),
        ("postgresql://user:pass@host/db", "postgresql+psycopg://user:pass@host/db"),
        ("sqlite:///./namaste.db", "sqlite:///./namaste.db"),
    ],
)
def test_database_url_normalization(configured_url: str, normalized_url: str) -> None:
    assert normalize_database_url(configured_url) == normalized_url
