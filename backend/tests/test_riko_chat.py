"""
CropGuard AI - Backend PyTest Suite: Riko Agricultural Assistant Chatbot
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_riko_chat_english():
    res = client.post(
        "/api/chat/riko",
        json={
            "query": "How do I treat Tomato Early Blight?",
            "language": "en"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert "reply" in data
    assert "Riko Assistant" in data["reply"]
    assert "suggestions" in data
    assert len(data["suggestions"]) >= 1


def test_riko_chat_tamil():
    res = client.post(
        "/api/chat/riko",
        json={
            "query": "தக்காளி கருகல் நோய் சிகிச்சை",
            "language": "ta"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert "Riko" in data["reply"]


def test_riko_chat_telugu():
    res = client.post(
        "/api/chat/riko",
        json={
            "query": "వాతావరణ ప్రమాదం",
            "language": "te"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert "Riko" in data["reply"]
