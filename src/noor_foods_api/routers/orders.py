from typing import Annotated, Any

from fastapi import APIRouter, Query, status

from .. import crud
from ..dependencies import CustomerDep, OrderDep, SessionDep
from ..models import (
    OrderCreate,
    OrderDetail,
    OrderRead,
    OrderStatus,
    OrderUpdate,
)

router = APIRouter(tags=["orders"])


@router.get("/orders", response_model=list[OrderRead])
def list_orders(
    session: SessionDep,
    customer_id: int | None = None,
    order_status: Annotated[OrderStatus | None, Query(alias="status")] = None,
    city: str | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    return crud.list_orders(
        session,
        customer_id=customer_id,
        order_status=order_status,
        city=city,
        limit=limit,
        offset=offset,
    )


@router.get("/orders/{order_id}", response_model=OrderDetail)
def get_order(order: OrderDep) -> Any:
    return order


@router.post(
    "/customers/{customer_id}/orders",
    response_model=OrderDetail,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    customer: CustomerDep, payload: OrderCreate, session: SessionDep
) -> Any:
    return crud.create_order(session, customer, payload)


@router.patch("/orders/{order_id}", response_model=OrderDetail)
def update_order(
    order: OrderDep, payload: OrderUpdate, session: SessionDep
) -> Any:
    return crud.update_order_status(session, order, payload)
