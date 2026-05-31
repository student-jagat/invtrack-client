from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.get("", response_model=List[schemas.OrderOut])
def get_orders(db: Session = Depends(get_db)):
    """Retrieve all orders placed in the system."""
    return db.query(models.Order).order_by(models.Order.id.desc()).all()

@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Retrieve a single order by ID."""
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found"
        )
    return order

@router.post("", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(order_in: schemas.OrderCreate, db: Session = Depends(get_db)):
    """
    Create a new order under a single database transaction:
    1. Verifies customer existence.
    2. Verifies product existence.
    3. Checks if available product stock >= requested quantity.
    4. Deducts purchased quantity from product stock.
    5. Calculates total_amount = price * quantity.
    6. Commits order and stock changes together.
    """
    # 1. Fetch customer
    customer = db.query(models.Customer).filter(models.Customer.id == order_in.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {order_in.customer_id} not found"
        )
        
    # 2. Fetch product
    product = db.query(models.Product).filter(models.Product.id == order_in.product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {order_in.product_id} not found"
        )
        
    # 3. Check stock levels
    if product.quantity < order_in.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient stock for product '{product.name}'. Only {product.quantity} left, requested {order_in.quantity}."
        )
        
    # Begin transactional updates
    try:
        # 4. Deduct quantity from product stock
        product.quantity -= order_in.quantity
        
        # 5. Calculate total = unit price * quantity
        total_amount = product.price * order_in.quantity
        
        # 6. Save order
        new_order = models.Order(
            customer_id=order_in.customer_id,
            product_id=order_in.product_id,
            quantity=order_in.quantity,
            total_amount=total_amount
        )
        
        db.add(new_order)
        db.commit()
        db.refresh(new_order)
        return new_order
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database transaction failed: {str(e)}"
        )

@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(order_id: int, db: Session = Depends(get_db)):
    """
    Cancel and delete an order under a single database transaction:
    1. Fetches order (or returns 404).
    2. Restores the order items back into the product inventory stock levels.
    3. Deletes the order row.
    """
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found"
        )
        
    # Fetch product
    product = db.query(models.Product).filter(models.Product.id == order.product_id).first()
    
    try:
        # If product still exists, restore stock
        if product:
            product.quantity += order.quantity
            
        db.delete(order)
        db.commit()
        return
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to cancel order: {str(e)}"
        )
