from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Database
    DATABASE_URL: str

    # Clerk
    CLERK_SECRET_KEY: str
    CLERK_PUBLISHABLE_KEY: str = ""

    # Stream.io
    NEXT_PUBLIC_STREAM_API_KEY: str
    STREAM_SECRET_KEY: str

    # Google Gemini
    GEMINI_API_KEY: str

    # Resend (email)
    RESEND_API_KEY: str
    ADMIN_EMAIL: str = "admin@example.com"

    # Admin
    ADMIN_PAYOUT_PASSWORD: str

    # App
    NEXT_PUBLIC_APP_URL: str = "http://localhost:3000"

    # CORS — comma-separated list of allowed origins
    CORS_ORIGINS: str = "http://localhost:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]


settings = Settings()
