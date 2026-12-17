import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture
def client():
    # Контекстный менеджер: все соединения живут в одном event loop
    with TestClient(app) as c:
        yield c


def test_two_users_chat(client):
    with client.websocket_connect("/ws/Magomed") as a:
        with client.websocket_connect("/ws/Ali") as b:
            # Magomed видит, что подключился Ali
            joined = a.receive_json()
            assert joined["type"] == "system"
            assert "Ali" in joined["text"]

            # Ali пишет, сообщение получают оба
            b.send_json({"text": "Салам"})
            msg_a = a.receive_json()
            msg_b = b.receive_json()
            assert msg_a == msg_b
            assert msg_a["type"] == "message"
            assert msg_a["username"] == "Ali"
            assert msg_a["text"] == "Салам"
            assert "timestamp" in msg_a

        # Ali вышел, Magomed получает уведомление
        left = a.receive_json()
        assert left["type"] == "system"
        assert "Ali" in left["text"]


def test_duplicate_username_rejected(client):
    with client.websocket_connect("/ws/Vagid"):
        with client.websocket_connect("/ws/Vagid") as second:
            event = second.receive()
            assert event["type"] == "websocket.close"
            assert event["code"] == 1008
