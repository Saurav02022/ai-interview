from prisma import Prisma

# Single shared Prisma client — connected on app startup, disconnected on shutdown.
db = Prisma()


async def connect_db() -> None:
    await db.connect()


async def disconnect_db() -> None:
    await db.disconnect()
