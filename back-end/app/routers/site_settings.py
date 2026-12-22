from fastapi import APIRouter

from app.core.deps import DB, AdminUser, SuperAdminUser
from app.schemas import PublicSettingsOut, SiteSettingsOut, SiteSettingsUpdate
from app.services.site_settings import (
    DELIVERY_FEE_KEY,
    ORDERS_EMAIL_KEY,
    get_delivery_fee,
    get_orders_email,
    set_setting,
)

router = APIRouter(tags=["Site Settings"])


@router.get("/settings", response_model=PublicSettingsOut,
            summary="Public settings (delivery fee shown at checkout)")
def public_settings(db: DB):
    return {"delivery_fee": float(get_delivery_fee(db))}


@router.get("/admin/settings", response_model=SiteSettingsOut,
            summary="Restaurant settings (admin)")
def admin_settings(db: DB, _: AdminUser):
    return {
        "delivery_fee": float(get_delivery_fee(db)),
        "orders_email": get_orders_email(db),
    }


@router.patch("/admin/settings", response_model=SiteSettingsOut,
              summary="Update delivery fee and orders email (admin)")
def update_admin_settings(data: SiteSettingsUpdate, db: DB, _: SuperAdminUser):
    set_setting(db, DELIVERY_FEE_KEY, str(data.delivery_fee))
    if data.orders_email:
        set_setting(db, ORDERS_EMAIL_KEY, str(data.orders_email))
    db.commit()
    return {
        "delivery_fee": float(get_delivery_fee(db)),
        "orders_email": get_orders_email(db),
    }
