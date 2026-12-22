import logging
from decimal import Decimal

from app.core.database import SessionLocal
from app.models import Order
from app.services.email import send_email

log = logging.getLogger("moods.order_email")


def _money(value: Decimal) -> str:
    return f"{value:.2f} EGP"


def _order_body(order: Order) -> str:
    lines = [
        f"Order #{order.id}",
        f"Status: {order.status.value}",
        f"Payment: {order.payment_method.value} (cash on delivery)"
        if order.payment_method.value == "cash"
        else f"Payment: {order.payment_method.value}",
        "",
        "Customer",
        f"  Name: {order.user.full_name}",
        f"  Phone: {order.phone}",
        f"  Email: {order.user.email}",
        "",
        "Delivery",
        f"  Address: {order.delivery_address}",
    ]
    if order.delivery_latitude is not None and order.delivery_longitude is not None:
        lines.append(
            "  Location: "
            f"https://www.google.com/maps?q={order.delivery_latitude},{order.delivery_longitude}"
        )
    if order.notes:
        lines.append(f"  Notes: {order.notes}")

    lines += ["", "Items"]
    for item in order.items:
        line_total = Decimal(item.unit_price) * item.quantity
        lines.append(
            f"  {item.quantity} x {item.product_name} "
            f"({_money(Decimal(item.unit_price))} each) = {_money(line_total)}"
        )

    lines += [
        "",
        f"Subtotal: {_money(Decimal(order.subtotal))}",
    ]
    if Decimal(order.discount) > 0:
        lines.append(f"Discount: -{_money(Decimal(order.discount))}")
    lines += [
        f"Delivery fee: {_money(Decimal(order.delivery_fee or 0))}",
        f"Total to collect: {_money(Decimal(order.total))}",
        "",
        "MOODS Restaurant & Cafe",
    ]
    return "\n".join(lines)


def send_order_emails(order_id: int, restaurant_email: str) -> None:
    """يبعت تفاصيل الطلب كاملة لإيميل المطعم وتأكيد للعميل.

    بيشتغل في الخلفية بعد تأكيد الطلب، وأي فشل في الإيميل
    مبيأثرش على الطلب نفسه.
    """
    db = SessionLocal()
    try:
        order = db.get(Order, order_id)
        if not order:
            return
        body = _order_body(order)
        if restaurant_email:
            send_email(
                restaurant_email,
                f"MOODS - New order #{order.id} ({_money(Decimal(order.total))})",
                body,
            )
        if order.user.email:
            send_email(
                order.user.email,
                f"MOODS - We got your order #{order.id}",
                "Thanks for ordering from MOODS. "
                "We'll prepare your order and call you if we need anything.\n\n"
                + body,
            )
    except Exception:  # noqa: BLE001
        log.exception("Failed to send order emails for order %s", order_id)
    finally:
        db.close()
