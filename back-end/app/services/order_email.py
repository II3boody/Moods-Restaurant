import logging

from app.core.database import SessionLocal
from app.models import Order
from app.services.email import send_email
from app.services.email_templates import order_email

log = logging.getLogger("moods.order_email")


def send_order_emails(order_id: int, restaurant_email: str, lang: str = "ar") -> None:
    """يبعت تفاصيل الطلب كاملة لإيميل المطعم وتأكيد للعميل.

    بيشتغل في الخلفية بعد تأكيد الطلب، وأي فشل في الإيميل
    مبيأثرش على الطلب نفسه.
    """
    db = SessionLocal()
    try:
        order = db.get(Order, order_id)
        if not order:
            return
        if restaurant_email:
            send_email(restaurant_email, *order_email(order, "ar", for_restaurant=True))
        if order.user.email:
            send_email(order.user.email, *order_email(order, lang, for_restaurant=False))
    except Exception:  # noqa: BLE001
        log.exception("Failed to send order emails for order %s", order_id)
    finally:
        db.close()
