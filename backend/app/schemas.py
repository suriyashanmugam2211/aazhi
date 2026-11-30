
from pydantic import BaseModel, Field, ConfigDict
from datetime import date as Date


# Fisherman registration
class FishermanCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=10, max_length=15)


class FishermanResponse(BaseModel):
    id: int
    name: str
    phone: str

    model_config = ConfigDict(from_attributes=True)


# Fishing record creation
class FishingRecordCreate(BaseModel):
    fisherman_id: int
    fish_type: str = Field(min_length=2, max_length=100)
    quantity: float = Field(gt=0)
    date: Date = Field(default_factory=Date.today)


class FishingRecordResponse(BaseModel):
    id: int
    fisherman_id: int
    fish_type: str
    quantity: float
    date: Date

    model_config = ConfigDict(from_attributes=True)

# Sales creation
class SaleCreate(BaseModel):
    record_id: int
    buyer_name: str | None = None
    selling_price: float = Field(gt=0)
    quantity_sold: float = Field(gt=0)


class SaleResponse(BaseModel):
    id: int
    record_id: int
    buyer_name: str | None
    selling_price: float
    quantity_sold: float
    total_amount: float

    model_config = ConfigDict(from_attributes=True)


# Expense creation
class ExpenseCreate(BaseModel):
    record_id: int
    expense_type: str = Field(min_length=2, max_length=100)
    amount: float = Field(gt=0)
    description: str | None = None


class ExpenseResponse(BaseModel):
    id: int
    record_id: int
    expense_type: str
    amount: float
    description: str | None

    model_config = ConfigDict(from_attributes=True)
