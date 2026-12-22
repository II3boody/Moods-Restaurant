from sqlalchemy.orm import Session

from app.models import Notification


def notify(
    db: Session,
    type: str,
    title: str,
    body: str | None,
    link: str,
    entity_id: int | None = None,
) -> Notification:
    """يضيف تنبيه للداشبورد. اللي بينده عليه مسؤول عن الـ commit."""
    notification = Notification(
        type=type, title=title, body=body, link=link, entity_id=entity_id
    )
    db.add(notification)
    return notification
