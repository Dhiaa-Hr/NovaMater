from functools import lru_cache
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import os

from dotenv import load_dotenv

load_dotenv()


MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "novamater")


class MongoConnection:
  def __init__(self) -> None:
    self._client: Optional[AsyncIOMotorClient] = None
    self._db: Optional[AsyncIOMotorDatabase] = None

  def connect(self) -> None:
    if not self._client:
      self._client = AsyncIOMotorClient(MONGODB_URI)
      self._db = self._client[MONGODB_DB_NAME]

  @property
  def db(self) -> AsyncIOMotorDatabase:
    if self._db is None:
      self.connect()
    assert self._db is not None
    return self._db


@lru_cache(maxsize=1)
def get_db() -> AsyncIOMotorDatabase:
  conn = MongoConnection()
  conn.connect()
  return conn.db

