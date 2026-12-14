
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "RAG Harness AI Engine"
    app_version: str = "0.1.0"
    debug: bool = False

    # LLM provider configuration
    llm_provider: str = "gemini"

    # Gemini configuration
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.1-flash-lite"

    # Groq configuration (optional fallback)
    groq_api_key: str | None = None
    groq_model: str = "openai/gpt-oss-120b"

    # Document storage configuration
    document_storage_backend: str = "local"

    # Supabase Storage configuration
    supabase_url: str | None = None
    supabase_service_role_key: str | None = None
    supabase_storage_bucket: str = "rag-harness-documents"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()