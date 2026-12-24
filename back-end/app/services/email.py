import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

log = logging.getLogger("moods.email")


def send_email(to: str, subject: str, body: str, html: str | None = None) -> None:
    """لو SMTP مش متظبط بيطبع الإيميل في الكونسول (مفيد في التطوير)."""
    if not settings.SMTP_HOST:
        log.warning("EMAIL (console) -> %s | %s\n%s", to, subject, body)
        return
    msg = EmailMessage()
    # الموضوع جواه نص من المستخدم أحيانًا، وسطر جديد فيه بيوقع الإرسال
    msg["From"], msg["To"], msg["Subject"] = settings.SMTP_FROM, to, " ".join(subject.split())
    msg.set_content(body)
    if html:
        msg.add_alternative(html, subtype="html")
    try:
        # 465 = SSL من الأول، أي بورت تاني (587) = STARTTLS
        use_ssl = settings.SMTP_PORT == 465
        smtp = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
        with smtp(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20) as s:
            if not use_ssl:
                s.starttls()
            if settings.SMTP_USER:
                s.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            s.send_message(msg)
    except Exception:  # noqa: BLE001
        log.exception("Failed to send email to %s", to)
