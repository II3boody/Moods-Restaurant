"""قوالب الإيميلات بهوية MOODS. كل دالة بترجع (subject, text, html).

الإيميل عميله محدود في الـ CSS، عشان كده التصميم جداول و inline styles.
أي نص جاي من المستخدم لازم يعدي على _e() قبل ما يدخل الـ HTML.
"""
import json
import logging
from decimal import Decimal
from html import escape

from app.core.database import SessionLocal
from app.models import SiteContent

log = logging.getLogger("moods.email")

INK, FLAME, FLAME_DEEP, FLAME_SOFT = "#14110f", "#fbb04d", "#d97706", "#feecd0"
CREAM, LINE, MUTED, WHITE = "#fffaf2", "#e6dccd", "#786c60", "#ffffff"


def pick_lang(accept_language: str | None) -> str:
    return "en" if (accept_language or "").strip().lower().startswith("en") else "ar"


def _e(value) -> str:
    return escape(str(value)).replace("\n", "<br>")


def _t(lang: str, ar: str, en: str) -> str:
    return ar if lang == "ar" else en


def _money(value, lang: str) -> str:
    return f"{Decimal(value):.2f} {_t(lang, 'ج.م', 'EGP')}"


def _about() -> dict:
    """بيانات المطعم من صفحة About للفوتر. لو مش موجودة الفوتر بيطلع من غيرها."""
    try:
        with SessionLocal() as db:
            row = db.get(SiteContent, "about")
            return json.loads(row.value) if row else {}
    except Exception:  # noqa: BLE001
        log.warning("Could not load About content for email footer", exc_info=True)
        return {}


def _p(text: str) -> str:
    return f'<p style="margin:0 0 16px;font-size:15px;line-height:1.7;">{_e(text)}</p>'


def _button(label: str, url: str) -> str:
    return (
        f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px auto 20px;"><tr>'
        f'<td bgcolor="{FLAME}" style="border-radius:12px;">'
        f'<a href="{escape(url)}" style="display:inline-block;padding:14px 32px;font-weight:bold;'
        f'font-size:15px;color:{INK};text-decoration:none;">{_e(label)}</a></td></tr></table>'
    )


def _rows(pairs: list[tuple[str, str]], lang: str) -> str:
    """جدول (عنوان / قيمة). القيمة HTML جاهز ومتأمن."""
    end = _t(lang, "left", "right")
    start = _t(lang, "right", "left")
    cells = "".join(
        f'<tr><td style="padding:9px 0;border-bottom:1px solid {LINE};font-size:14px;color:{MUTED};'
        f'text-align:{start};vertical-align:top;width:34%;">{_e(k)}</td>'
        f'<td style="padding:9px 0;border-bottom:1px solid {LINE};font-size:14px;'
        f'text-align:{end};vertical-align:top;word-break:break-word;">{v}</td></tr>'
        for k, v in pairs
    )
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
            f'style="margin:0 0 20px;">{cells}</table>')


def _layout(lang: str, title: str, content: str, preview: str) -> str:
    direction = _t(lang, "rtl", "ltr")
    align = _t(lang, "right", "left")
    font = _t(lang, "'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif",
              "'Plus Jakarta Sans',Helvetica,Arial,sans-serif")
    about = _about()
    contact = [_e(about[k]) for k in ("address", "phone", "working_hours") if about.get(k)]
    links = [f'<a href="{escape(about[k])}" style="color:{FLAME};">{label}</a>'
             for k, label in (("facebook", "Facebook"), ("instagram", "Instagram"))
             if str(about.get(k, "")).startswith("https://")]
    footer = "<br>".join(contact + ([" &nbsp; ".join(links)] if links else []))
    return f"""<!doctype html>
<html lang="{lang}" dir="{direction}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:{CREAM};">
<div style="display:none;max-height:0;overflow:hidden;">{_e(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{CREAM}">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="{direction}"
 style="max-width:560px;font-family:{font};color:{INK};">
<tr><td align="center" bgcolor="{INK}" style="padding:26px;border-radius:16px 16px 0 0;border-bottom:4px solid {FLAME};">
<div dir="ltr" style="font-size:28px;font-weight:800;letter-spacing:4px;color:{FLAME};">MOODS</div>
<div style="font-size:13px;color:{CREAM};margin-top:4px;">{_t(lang, "مطعم وكافيه", "Restaurant &amp; Cafe")}</div>
</td></tr>
<tr><td bgcolor="{WHITE}" style="padding:30px 26px 14px;text-align:{align};border:1px solid {LINE};border-top:0;">
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.4;">{_e(title)}</h1>
{content}
</td></tr>
<tr><td align="center" bgcolor="{INK}" style="padding:20px;border-radius:0 0 16px 16px;font-size:13px;line-height:1.9;color:{CREAM};">
{footer or "MOODS"}
</td></tr>
</table></td></tr></table></body></html>"""


def password_reset(name: str, link: str, minutes: int, lang: str):
    title = _t(lang, "إعادة تعيين كلمة السر", "Reset your password")
    hello = _t(lang, f"أهلًا {name}،", f"Hi {name},")
    intro = _t(lang, f"دوس على الزرار عشان تختار كلمة سر جديدة. اللينك صالح لمدة {minutes} دقيقة.",
               f"Use the button to choose a new password. The link is valid for {minutes} minutes.")
    ignore = _t(lang, "لو مطلبتش ده، تجاهل الإيميل وكلمة السر هتفضل زي ما هي.",
                "If you didn't ask for this, ignore this email and your password stays as it is.")
    content = _p(hello) + _p(intro) + _button(title, link) + _p(ignore)
    return (f"MOODS - {title}", f"{hello}\n\n{intro}\n{link}\n\n{ignore}\n",
            _layout(lang, title, content, intro))


def password_otp(name: str, code: str, minutes: int, lang: str):
    title = _t(lang, "كود تغيير كلمة السر", "Your password change code")
    hello = _t(lang, f"أهلًا {name}،", f"Hi {name},")
    intro = _t(lang, f"اكتب الكود ده في الموقع. صالح لمدة {minutes} دقايق.",
               f"Enter this code on the website. It is valid for {minutes} minutes.")
    ignore = _t(lang, "لو مطلبتش تغيير كلمة السر، تجاهل الإيميل.",
                "If you didn't ask to change your password, ignore this email.")
    box = (f'<div dir="ltr" style="margin:6px 0 20px;padding:18px;text-align:center;background:{FLAME_SOFT};'
           f'border:2px dashed {FLAME_DEEP};border-radius:12px;font-size:34px;font-weight:800;'
           f'letter-spacing:10px;">{_e(code)}</div>')
    content = _p(hello) + _p(intro) + box + _p(ignore)
    return (f"MOODS - {title}", f"{hello}\n\n{intro}\n{code}\n\n{ignore}\n",
            _layout(lang, title, content, intro))


def order_email(order, lang: str, for_restaurant: bool):
    total = _money(order.total, lang)
    if for_restaurant:
        title = _t(lang, f"طلب جديد رقم #{order.id}", f"New order #{order.id}")
        intro = _t(lang, f"المبلغ المطلوب تحصيله: {total}", f"Total to collect: {total}")
        subject = f"MOODS - {title} ({total})"
    else:
        title = _t(lang, "استلمنا طلبك", "We got your order")
        intro = _t(lang, f"شكرًا إنك طلبت من MOODS يا {order.user.full_name}. هنجهز طلبك ولو احتجنا حاجة هنكلمك.",
                   f"Thanks for ordering from MOODS, {order.user.full_name}. "
                   "We'll prepare your order and call you if we need anything.")
        subject = f"MOODS - {title} #{order.id}"

    method = order.payment_method.value
    payment = _t(lang, "كاش عند الاستلام", "Cash on delivery") if method == "cash" else method

    details = [(_t(lang, "رقم الطلب", "Order"), f"#{order.id}"),
               (_t(lang, "الدفع", "Payment"), payment)]
    if for_restaurant:
        details += [(_t(lang, "العميل", "Customer"), order.user.full_name),
                    (_t(lang, "الإيميل", "Email"), order.user.email)]
    details += [(_t(lang, "التليفون", "Phone"), order.phone),
                (_t(lang, "العنوان", "Address"), order.delivery_address)]
    if order.notes:
        details.append((_t(lang, "ملاحظات", "Notes"), order.notes))

    items = [(f"{i.quantity} × {i.product_name}", Decimal(i.unit_price) * i.quantity) for i in order.items]
    sums = [(_t(lang, "المجموع", "Subtotal"), _money(order.subtotal, lang))]
    if Decimal(order.discount) > 0:
        sums.append((_t(lang, "الخصم", "Discount"), "- " + _money(order.discount, lang)))
    sums.append((_t(lang, "التوصيل", "Delivery fee"), _money(order.delivery_fee or 0, lang)))
    total_label = _t(lang, "الإجمالي", "Total")

    end = _t(lang, "left", "right")
    item_rows = "".join(
        f'<tr><td style="padding:10px 0;border-bottom:1px solid {LINE};font-size:15px;">{_e(n)}</td>'
        f'<td style="padding:10px 0;border-bottom:1px solid {LINE};font-size:15px;text-align:{end};'
        f'white-space:nowrap;">{_money(v, lang)}</td></tr>' for n, v in items)
    sum_rows = "".join(
        f'<tr><td style="padding:8px 0 0;font-size:14px;color:{MUTED};">{_e(k)}</td>'
        f'<td style="padding:8px 0 0;font-size:14px;color:{MUTED};text-align:{end};">{_e(v)}</td></tr>'
        for k, v in sums)
    table = (
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0">{item_rows}{sum_rows}</table>'
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{FLAME_SOFT}" '
        f'style="margin:14px 0 22px;border-radius:12px;"><tr>'
        f'<td style="padding:14px 16px;font-size:16px;font-weight:bold;">{total_label}</td>'
        f'<td style="padding:14px 16px;font-size:20px;font-weight:800;text-align:{end};">{total}</td></tr></table>')

    content = _p(intro) + table + _rows([(k, _e(v)) for k, v in details], lang)
    text_lines = [intro, ""] + [f"{k}: {v}" for k, v in details] + [""]
    text_lines += [f"{n} = {_money(v, lang)}" for n, v in items]
    text_lines += [f"{k}: {v}" for k, v in sums] + [f"{total_label}: {total}"]

    if order.delivery_latitude is not None and order.delivery_longitude is not None:
        url = f"https://www.google.com/maps?q={order.delivery_latitude},{order.delivery_longitude}"
        text_lines.append(url)
        if for_restaurant:
            content += _button(_t(lang, "افتح الموقع على الخريطة", "Open location in Maps"), url)

    return subject, "\n".join(text_lines), _layout(lang, title, content, intro)


def contact_notification(data, lang: str = "ar"):
    title = _t(lang, "رسالة جديدة من الموقع", "New message from the website")
    pairs = [(_t(lang, "الاسم", "Name"), data.name), (_t(lang, "الإيميل", "Email"), data.email),
             (_t(lang, "التليفون", "Phone"), data.phone or "-"),
             (_t(lang, "الموضوع", "Subject"), data.subject)]
    box = (f'<div style="margin:0 0 18px;padding:16px;background:{CREAM};border:1px solid {LINE};'
           f'border-radius:12px;font-size:15px;line-height:1.7;word-break:break-word;">{_e(data.message)}</div>')
    content = _rows([(k, _e(v)) for k, v in pairs], lang) + box
    text = "\n".join(f"{k}: {v}" for k, v in pairs) + f"\n\n{data.message}\n"
    return f"MOODS - {title}: {data.subject}", text, _layout(lang, title, content, data.subject)


def contact_received(lang: str):
    """رد تلقائي للعميل. من غير أي كلام كتبه، عشان الفورم متتستغلش في إرسال سبام."""
    title = _t(lang, "رسالتك وصلتنا", "We received your message")
    body = _t(lang, "شكرًا إنك تواصلت مع MOODS. هنقرا رسالتك ونرد عليك في أقرب وقت.",
              "Thanks for contacting MOODS. We'll read your message and get back to you soon.")
    return f"MOODS - {title}", body + "\n", _layout(lang, title, _p(body), body)
