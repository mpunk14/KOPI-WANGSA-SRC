import asyncio
from contextlib import asynccontextmanager, suppress
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List
import logging
import os
import uuid

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")
from lib.db import client, db, ensure_indexes

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.index_task = asyncio.create_task(ensure_indexes())
    yield
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()

app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class MessageCreate(BaseModel):
    category: str
    message: str
    rating: int | None = None

class ActionResponse(BaseModel):
    id: str
    status: str
    message: str

class OrderStatusUpdate(BaseModel):
    status: str

class MenuStockUpdate(BaseModel):
    stock: int

orders = [
    {"id": "KW-2401", "customer": "Nadia Putri", "items": "Es Kopi Susu Wangsa × 2", "status": "Menunggu", "eta_minutes": 18, "sla_minutes": 12, "created_at": (datetime.now(timezone.utc) - timedelta(minutes=17)).isoformat(), "total": "Rp56.000"},
    {"id": "KW-2402", "customer": "Raka Pratama", "items": "Americano · Croissant", "status": "Diproses", "eta_minutes": 8, "sla_minutes": 21, "created_at": (datetime.now(timezone.utc) - timedelta(minutes=6)).isoformat(), "total": "Rp48.000"},
    {"id": "KW-2403", "customer": "Sinta Aulia", "items": "Matcha Latte", "status": "Siap diambil", "eta_minutes": 0, "sla_minutes": 34, "created_at": (datetime.now(timezone.utc) - timedelta(minutes=26)).isoformat(), "total": "Rp32.000"},
]

menu_items = [
    {"id": "menu-1", "name": "Es Kopi Susu Wangsa", "category": "Signature", "stock": 18, "eta_minutes": 8, "available": True},
    {"id": "menu-2", "name": "Americano", "category": "Coffee", "stock": 24, "eta_minutes": 6, "available": True},
    {"id": "menu-3", "name": "Matcha Latte", "category": "Non-coffee", "stock": 5, "eta_minutes": 12, "available": True},
    {"id": "menu-4", "name": "Croissant Butter", "category": "Food", "stock": 0, "eta_minutes": 0, "available": False},
]

@api_router.get("/")
async def root():
    return {"message": "Kopi Wangsa API ready"}

@api_router.get("/dashboard")
async def dashboard():
    return {"name": "Nadia", "points": 860, "next_reward": 140, "level": "Wangsa Regular", "voucher": "Gratis 1 Es Kopi Susu", "activity_count": 4}

@api_router.post("/feedback", response_model=ActionResponse)
async def feedback(input: MessageCreate):
    item = ActionResponse(id=str(uuid.uuid4()), status="received", message="Feedback kamu sudah diterima. Terima kasih!")
    await db.wangsa_feedback.insert_one({**item.model_dump(), **input.model_dump(), "created_at": datetime.now(timezone.utc).isoformat()})
    return item

@api_router.post("/support", response_model=ActionResponse)
async def support(input: MessageCreate):
    item = ActionResponse(id=str(uuid.uuid4()), status="open", message="Laporan kamu sudah dibuat. Tim Wangsa akan menghubungi kamu.")
    await db.wangsa_support.insert_one({**item.model_dump(), **input.model_dump(), "created_at": datetime.now(timezone.utc).isoformat()})
    return item

@api_router.post("/referrals", response_model=ActionResponse)
async def referral():
    return ActionResponse(id=str(uuid.uuid4()), status="shared", message="Tautan referral siap dibagikan.")

@api_router.get("/crew/orders")
async def crew_orders():
    now = datetime.now(timezone.utc)
    enriched = []
    for order in orders:
        created_at = datetime.fromisoformat(order["created_at"])
        elapsed = max(0, int((now - created_at).total_seconds() // 60))
        enriched.append({**order, "elapsed_minutes": elapsed, "is_overdue": order["status"] != "Selesai" and elapsed > order["sla_minutes"], "priority": "prioritas" if order["status"] != "Selesai" and elapsed > order["sla_minutes"] else "normal"})
    return {"updated_at": now.isoformat(), "orders": enriched}

@api_router.patch("/crew/orders/{order_id}")
async def update_order(order_id: str, input: OrderStatusUpdate):
    allowed = {"Menunggu", "Diproses", "Siap diambil", "Selesai"}
    if input.status not in allowed:
        raise HTTPException(status_code=422, detail="Status pesanan tidak valid")
    for order in orders:
        if order["id"] == order_id:
            order["status"] = input.status
            return (await crew_orders())["orders"][next(index for index, item in enumerate(orders) if item["id"] == order_id)]
    raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan")

@api_router.get("/crew/menu")
async def crew_menu():
    return {"updated_at": datetime.now(timezone.utc).isoformat(), "items": menu_items}

@api_router.patch("/crew/menu/{item_id}")
async def update_menu(item_id: str, input: MenuStockUpdate):
    if input.stock < 0:
        raise HTTPException(status_code=422, detail="Stok tidak boleh negatif")
    for item in menu_items:
        if item["id"] == item_id:
            item["stock"] = input.stock
            item["available"] = input.stock > 0
            return item
    raise HTTPException(status_code=404, detail="Menu tidak ditemukan")

@api_router.post("/crew/pos/sync")
async def sync_pos():
    synced_at = datetime.now(timezone.utc).isoformat()
    return {"status": "synced", "source": "Kasir Wangsa prototype", "synced_at": synced_at, "orders": len(orders), "menu_items": len(menu_items), "message": "Pesanan dan stok berhasil disinkronkan."}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    await db.status_checks.insert_one(status_obj.model_dump())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    records = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    return [StatusCheck(**record) for record in records]

app.include_router(api_router)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ["CORS_ORIGINS"].split(","), allow_methods=["*"], allow_headers=["*"])
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")