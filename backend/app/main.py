from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import engine, Base, get_db
from app import models, schemas

app = FastAPI(
    title="AAZHI API",
    description="A Voice-First Digital Companion for Fishermen",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://[::1]:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "message": "Welcome to AAZHI Backend!",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "connected"
    }


# 1. Register a fisherman
@app.post("/fishermen/", response_model=schemas.FishermanResponse)
def create_fisherman(
    fisherman: schemas.FishermanCreate,
    db: Session = Depends(get_db)
):
    new_fisherman = models.Fisherman(
        name=fisherman.name,
        phone=fisherman.phone
    )

    db.add(new_fisherman)

    try:
        db.commit()
        db.refresh(new_fisherman)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="This phone number is already registered"
        )

    return new_fisherman


# 2. View all fishermen
@app.get("/fishermen/", response_model=list[schemas.FishermanResponse])
def get_fishermen(db: Session = Depends(get_db)):
    return db.query(models.Fisherman).all()


# 3. Record a fish catch
@app.post("/records/", response_model=schemas.FishingRecordResponse)
def create_fishing_record(
    record: schemas.FishingRecordCreate,
    db: Session = Depends(get_db)
):
    fisherman = db.query(models.Fisherman).filter(
        models.Fisherman.id == record.fisherman_id
    ).first()

    if not fisherman:
        raise HTTPException(
            status_code=404,
            detail="Fisherman not found"
        )

    new_record = models.FishingRecord(
        fisherman_id=record.fisherman_id,
        fish_type=record.fish_type,
        quantity=record.quantity,
        date=record.date
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# 4. View all fishing records
@app.get("/records/", response_model=list[schemas.FishingRecordResponse])
def get_fishing_records(db: Session = Depends(get_db)):
    return db.query(models.FishingRecord).all()

# 5. Record fish sales
@app.post("/sales/", response_model=schemas.SaleResponse)
def create_sale(
    sale: schemas.SaleCreate,
    db: Session = Depends(get_db)
):
    record = db.query(models.FishingRecord).filter(
        models.FishingRecord.id == sale.record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Fishing record not found"
        )

    total = sale.selling_price * sale.quantity_sold

    new_sale = models.Sale(
        record_id=sale.record_id,
        buyer_name=sale.buyer_name,
        selling_price=sale.selling_price,
        quantity_sold=sale.quantity_sold,
        total_amount=total
    )

    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)

    return new_sale


# 6. Record fishing expenses
@app.post("/expenses/", response_model=schemas.ExpenseResponse)
def create_expense(
    expense: schemas.ExpenseCreate,
    db: Session = Depends(get_db)
):
    record = db.query(models.FishingRecord).filter(
        models.FishingRecord.id == expense.record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Fishing record not found"
        )

    new_expense = models.Expense(
        record_id=expense.record_id,
        expense_type=expense.expense_type,
        amount=expense.amount,
        description=expense.description
    )

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return new_expense


# 7. Calculate fishing profit
@app.get("/profit/{record_id}")
def calculate_profit(
    record_id: int,
    db: Session = Depends(get_db)
):
    record = db.query(models.FishingRecord).filter(
        models.FishingRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Fishing record not found"
        )

    total_income = sum(
        sale.total_amount for sale in record.sales
    )

    total_expenses = sum(
        expense.amount for expense in record.expenses
    )

    profit = total_income - total_expenses

    return {
        "record_id": record_id,
        "fish_type": record.fish_type,
        "total_income": round(total_income, 2),
        "total_expenses": round(total_expenses, 2),
        "net_profit": round(profit, 2)
    }

@app.get("/sales/", response_model=list[schemas.SaleResponse])
def get_sales(db: Session = Depends(get_db)):
    return db.query(models.Sale).all()

@app.get("/expenses/", response_model=list[schemas.ExpenseResponse])
def get_expenses(db: Session = Depends(get_db)):
    return db.query(models.Expense).all()

@app.get(
    "/fishermen/{fisherman_id}/records/",
    response_model=list[schemas.FishingRecordResponse]
)
def get_fisherman_records(
    fisherman_id: int,
    db: Session = Depends(get_db)
):
    fisherman = db.query(models.Fisherman).filter(
        models.Fisherman.id == fisherman_id
    ).first()

    if not fisherman:
        raise HTTPException(
            status_code=404,
            detail="Fisherman not found"
        )

    return db.query(models.FishingRecord).filter(
        models.FishingRecord.fisherman_id == fisherman_id
    ).all()

@app.get("/dashboard/{fisherman_id}")
def get_dashboard(fisherman_id: int, db: Session = Depends(get_db)):
    fisherman = db.query(models.Fisherman).filter(
        models.Fisherman.id == fisherman_id
    ).first()

    if not fisherman:
        raise HTTPException(status_code=404, detail="Fisherman not found")

    records = db.query(models.FishingRecord).filter(
        models.FishingRecord.fisherman_id == fisherman_id
    ).all()

    total_fish_caught = sum(record.quantity for record in records)

    total_income = sum(
        sale.total_amount
        for record in records
        for sale in record.sales
    )

    total_expenses = sum(
        expense.amount
        for record in records
        for expense in record.expenses
    )

    net_profit = total_income - total_expenses

    return {
        "fisherman_id": fisherman_id,
        "fisherman_name": fisherman.name,
        "total_fish_caught": total_fish_caught,
        "total_income": total_income,
        "total_expenses": total_expenses,
        "net_profit": net_profit,
        "total_fishing_records": len(records)
    }
