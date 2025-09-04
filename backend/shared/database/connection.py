import os
from typing import AsyncGenerator
from contextlib import asynccontextmanager
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import NullPool
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class DatabaseManager:
    def __init__(self):
        # Support both old MYSQL_ and new POSTGRES_ env vars for backward compatibility
        self.user = os.getenv('POSTGRES_USER', os.getenv('MYSQL_USER', 'postgres'))
        self.password = os.getenv('POSTGRES_PASSWORD', os.getenv('MYSQL_PASSWORD', 'password'))
        self.host = os.getenv('POSTGRES_HOST', os.getenv('MYSQL_HOST', 'localhost'))
        self.port = os.getenv('POSTGRES_PORT', os.getenv('MYSQL_PORT', '5432'))
        self.database = os.getenv('POSTGRES_DATABASE', os.getenv('MYSQL_DATABASE_NAME', 'socialsyncdb'))
        
        # Build async database URL - using asyncpg driver for PostgreSQL
        self.database_url = f"postgresql+asyncpg://{self.user}:{self.password}@{self.host}:{self.port}/{self.database}"
        
        # Create async engine
        self.engine = create_async_engine(
            self.database_url,
            echo=os.getenv('DATABASE_ECHO', 'false').lower() == 'true',
            poolclass=NullPool,  # Use NullPool for async connections
        )
        
        # Create async session factory
        self.async_session_maker = async_sessionmaker(
            self.engine,
            class_=AsyncSession,
            expire_on_commit=False
        )
    
    async def get_session(self) -> AsyncGenerator[AsyncSession, None]:
        """
        Dependency to get async database session.
        Used in FastAPI dependency injection.
        """
        async with self.async_session_maker() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise
            finally:
                await session.close()
    
    @asynccontextmanager
    async def session_scope(self):
        """
        Context manager for database sessions.
        Useful for non-FastAPI contexts.
        """
        async with self.async_session_maker() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise
            finally:
                await session.close()
    
    async def close(self):
        """Close database connection."""
        await self.engine.dispose()
    
    async def create_tables(self):
        """Create all tables in the database."""
        from .models import Base
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    
    async def drop_tables(self):
        """Drop all tables in the database."""
        from .models import Base
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)


# Create a single instance
db_manager = DatabaseManager()


# FastAPI dependency
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency to get database session."""
    async for session in db_manager.get_session():
        yield session