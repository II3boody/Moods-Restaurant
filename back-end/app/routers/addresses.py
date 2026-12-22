"""أماكن التوصيل المحفوظة عند العميل: يقترحها عليه الموقع كل مرة بدل ما يكتبها من الأول."""
from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select, update

from app.core.deps import DB, CurrentUser
from app.models import UserAddress
from app.schemas import AddressIn, AddressOut, AddressUpdate

router = APIRouter(prefix="/addresses", tags=["Addresses"])

MAX_ADDRESSES = 10


def _own(db, user, address_id: int) -> UserAddress:
    row = db.scalar(select(UserAddress).where(
        UserAddress.id == address_id, UserAddress.user_id == user.id))
    if not row:
        raise HTTPException(404, "Address not found")
    return row


def _make_default(db, user, keep_id: int) -> None:
    """مكان أساسي واحد بس لكل عميل."""
    db.execute(update(UserAddress)
               .where(UserAddress.user_id == user.id, UserAddress.id != keep_id)
               .values(is_default=False))


@router.get("", response_model=list[AddressOut], summary="My saved delivery places")
def list_addresses(db: DB, user: CurrentUser):
    return db.scalars(
        select(UserAddress)
        .where(UserAddress.user_id == user.id)
        .order_by(UserAddress.is_default.desc(), UserAddress.updated_at.desc())
    ).all()


@router.post("", response_model=AddressOut, status_code=201, summary="Save a delivery place")
def create_address(data: AddressIn, db: DB, user: CurrentUser):
    count = db.scalar(select(func.count()).select_from(UserAddress)
                      .where(UserAddress.user_id == user.id))
    if count >= MAX_ADDRESSES:
        raise HTTPException(400, f"You can save up to {MAX_ADDRESSES} places")

    row = UserAddress(user_id=user.id, **data.model_dump())
    # أول مكان يتحفظ يبقى الأساسي تلقائيًا
    if count == 0:
        row.is_default = True
    db.add(row)
    db.flush()
    if row.is_default:
        _make_default(db, user, row.id)
    db.commit()
    db.refresh(row)
    return row


@router.patch("/{address_id}", response_model=AddressOut, summary="Update a saved place")
def update_address(address_id: int, data: AddressUpdate, db: DB, user: CurrentUser):
    row = _own(db, user, address_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    if row.is_default:
        _make_default(db, user, row.id)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/{address_id}", summary="Delete a saved place")
def delete_address(address_id: int, db: DB, user: CurrentUser):
    row = _own(db, user, address_id)
    was_default = row.is_default
    db.delete(row)
    db.flush()
    if was_default:
        # خلي أحدث مكان باقي هو الأساسي
        nxt = db.scalar(select(UserAddress).where(UserAddress.user_id == user.id)
                        .order_by(UserAddress.updated_at.desc()))
        if nxt:
            nxt.is_default = True
    db.commit()
    return {"message": "Address deleted"}
