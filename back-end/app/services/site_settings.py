from decimal import Decimal, InvalidOperation

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import SiteSetting

DELIVERY_FEE_KEY = "delivery_fee"
ORDERS_EMAIL_KEY = "orders_email"


def get_setting(db: Session, key: str) -> str | None:
    row = db.get(SiteSetting, key)
    return row.value if row else None


def set_setting(db: Session, key: str, value: str) -> None:
    row = db.get(SiteSetting, key)
    if row:
        row.value = value
    else:
        db.add(SiteSetting(key=key, value=value))


def get_delivery_fee(db: Session) -> Decimal:
    """سعر التوصيل اللي الأدمن محدده من الداشبورد (0 = توصيل مجاني)."""
    raw = get_setting(db, DELIVERY_FEE_KEY)
    try:
        return Decimal(raw) if raw else Decimal("0")
    except InvalidOperation:
        return Decimal("0")


def get_orders_email(db: Session) -> str:
    """إيميل استقبال الطلبات: من الداشبورد، أو من الـ env، أو إيميل السوبر أدمن."""
    return (
        get_setting(db, ORDERS_EMAIL_KEY)
        or settings.ORDERS_EMAIL
        or settings.FIRST_SUPERADMIN_EMAIL
    )
