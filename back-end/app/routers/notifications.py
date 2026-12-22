from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func, select, update

from app.core.deps import DB, AdminUser
from app.models import (
    ContactMessage,
    Notification,
    Order,
    OrderStatus,
    Review,
)
from app.schemas import (
    Message,
    NotificationCountsOut,
    NotificationOut,
    Page,
)

router = APIRouter(prefix="/admin/notifications", tags=["Notifications"])


@router.get("", response_model=Page[NotificationOut],
            summary="Dashboard notifications (admin)")
def list_notifications(db: DB, _: AdminUser, unread_only: bool = False,
                       page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100)):
    q = select(Notification)
    if unread_only:
        q = q.where(Notification.is_read.is_(False))
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = db.scalars(
        q.order_by(Notification.id.desc()).offset((page - 1) * size).limit(size)
    ).all()
    return dict(items=items, total=total, page=page, size=size)


@router.get("/counts", response_model=NotificationCountsOut,
            summary="Unread counts per panel for sidebar badges (admin)")
def notification_counts(db: DB, _: AdminUser):
    def unread(type_: str) -> int:
        return db.scalar(
            select(func.count()).select_from(Notification).where(
                Notification.is_read.is_(False), Notification.type == type_
            )
        ) or 0

    return NotificationCountsOut(
        total=db.scalar(
            select(func.count()).select_from(Notification).where(
                Notification.is_read.is_(False)
            )
        ) or 0,
        orders=unread("order"),
        reviews=unread("review"),
        messages=unread("message"),
        complaints=unread("complaint"),
        pending_orders=db.scalar(
            select(func.count()).select_from(Order).where(
                Order.status == OrderStatus.pending
            )
        ) or 0,
        pending_reviews=db.scalar(
            select(func.count()).select_from(Review).where(
                Review.is_approved.is_(False)
            )
        ) or 0,
        unread_messages=db.scalar(
            select(func.count()).select_from(ContactMessage).where(
                ContactMessage.is_read.is_(False)
            )
        ) or 0,
    )


@router.patch("/{notification_id}/read", response_model=NotificationOut,
              summary="Mark one notification as read (admin)")
def mark_read(notification_id: int, db: DB, _: AdminUser):
    notification = db.get(Notification, notification_id)
    if not notification:
        raise HTTPException(404, "Notification not found")
    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification


@router.post("/read-all", response_model=Message,
             summary="Mark all notifications as read (admin)")
def mark_all_read(db: DB, _: AdminUser, type: str | None = None):
    stmt = update(Notification).where(Notification.is_read.is_(False))
    if type:
        stmt = stmt.where(Notification.type == type)
    db.execute(stmt.values(is_read=True))
    db.commit()
    return Message(message="All notifications marked as read")
