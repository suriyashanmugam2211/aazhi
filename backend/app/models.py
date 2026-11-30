
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from datetime import date

from app.database import Base


# 1. Fishermen Table
class Fisherman(Base):
    __tablename__ = "fishermen"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(15), unique=True, nullable=False)

    fishing_records = relationship(
        "FishingRecord",
        back_populates="fisherman",
        cascade="all, delete-orphan"
    )


# 2. Fishing Records Table
class FishingRecord(Base):
    __tablename__ = "fishing_records"

    id = Column(Integer, primary_key=True, index=True)
    fisherman_id = Column(Integer, ForeignKey("fishermen.id"))

    date = Column(Date, default=date.today)
    fish_type = Column(String(100), nullable=False)
    quantity = Column(Float, nullable=False)

    fisherman = relationship(
        "Fisherman",
        back_populates="fishing_records"
    )

    sales = relationship(
        "Sale",
        back_populates="fishing_record",
        cascade="all, delete-orphan"
    )

    expenses = relationship(
        "Expense",
        back_populates="fishing_record",
        cascade="all, delete-orphan"
    )


# 3. Sales Table
class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("fishing_records.id"))

    buyer_name = Column(String(100), nullable=True)
    selling_price = Column(Float, nullable=False)
    quantity_sold = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)

    fishing_record = relationship(
        "FishingRecord",
        back_populates="sales"
    )


# 4. Expenses Table
class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("fishing_records.id"))

    expense_type = Column(String(100), nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String(255), nullable=True)

    fishing_record = relationship(
        "FishingRecord",
        back_populates="expenses"
    )
