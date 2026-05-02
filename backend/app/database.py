import motor.motor_asyncio

from app.config import settings

client: motor.motor_asyncio.AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB_NAME]
    print(f"[DB] Connected to MongoDB: {settings.MONGO_DB_NAME}")


async def disconnect_db():
    global client
    if client:
        client.close()
        print("[DB] Disconnected from MongoDB")


def get_db():
    return db
