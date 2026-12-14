
import json
from pathlib import Path
from urllib.parse import quote

import httpx

from app.config import settings


class DocumentStore:

    def __init__(self, storage_dir=None):
        self.backend = settings.document_storage_backend.strip().lower()

        if self.backend == "local":
            if storage_dir is None:
                project_root = Path(__file__).resolve().parents[2]
                storage_dir = project_root / "storage"

            self.storage_dir = Path(storage_dir)
            self.storage_dir.mkdir(parents=True, exist_ok=True)

        elif self.backend == "supabase":
            if not settings.supabase_url:
                raise ValueError("SUPABASE_URL is required.")

            if not settings.supabase_service_role_key:
                raise ValueError("Supabase secret key is required.")

            self.supabase_url = settings.supabase_url.rstrip("/")
            self.supabase_key = settings.supabase_service_role_key
            self.bucket = settings.supabase_storage_bucket

        else:
            raise ValueError(
                f"Unsupported document storage backend: {self.backend}"
            )

    def _validate_document_id(self, document_id: str) -> None:
        if (
            not document_id
            or Path(document_id).name != document_id
            or document_id in {".", ".."}
        ):
            raise ValueError("Invalid document ID.")

    def _headers(self, content_type=None):
        headers = {
            "apikey": self.supabase_key
        }

        if content_type:
            headers["Content-Type"] = content_type

        return headers

    def _object_url(self, document_id: str) -> str:
        bucket = quote(self.bucket, safe="")
        filename = quote(f"{document_id}.json", safe="")

        return (
            f"{self.supabase_url}/storage/v1/object/"
            f"{bucket}/{filename}"
        )

    def save_document(self, document: dict) -> None:
        document_id = document.get("document_id")

        self._validate_document_id(document_id)

        if self.backend == "local":
            file_path = self.storage_dir / f"{document_id}.json"
            temporary_path = self.storage_dir / f"{document_id}.tmp"

            try:
                with temporary_path.open("w", encoding="utf-8") as file:
                    json.dump(
                        document,
                        file,
                        ensure_ascii=False,
                        indent=2
                    )

                temporary_path.replace(file_path)

            except Exception:
                if temporary_path.exists():
                    temporary_path.unlink()
                raise

            return

        url = self._object_url(document_id)

        payload = json.dumps(
            document,
            ensure_ascii=False,
            indent=2
        ).encode("utf-8")

        headers = self._headers("application/json")
        headers["x-upsert"] = "true"

        with httpx.Client(timeout=30.0) as client:
            response = client.post(
                url,
                content=payload,
                headers=headers
            )
            response.raise_for_status()

    def get_document(self, document_id: str) -> dict | None:
        self._validate_document_id(document_id)

        if self.backend == "local":
            file_path = self.storage_dir / f"{document_id}.json"

            if not file_path.exists():
                return None

            with file_path.open("r", encoding="utf-8") as file:
                document = json.load(file)

        else:
            url = self._object_url(document_id)

            with httpx.Client(timeout=30.0) as client:
                response = client.get(
                    url,
                    headers=self._headers()
                )

                if response.status_code == 404:
                    return None

                response.raise_for_status()
                document = response.json()

        if not isinstance(document, dict):
            raise ValueError(
                f"Invalid document data for {document_id}"
            )

        return document

    def load_all_documents(self) -> list[dict]:
        if self.backend == "local":
            documents = []

            for file_path in sorted(self.storage_dir.glob("*.json")):
                with file_path.open("r", encoding="utf-8") as file:
                    document = json.load(file)

                if not isinstance(document, dict):
                    raise ValueError(
                        f"Invalid document data in {file_path.name}"
                    )

                documents.append(document)

            return documents

        documents = []
        offset = 0
        limit = 100

        bucket = quote(self.bucket, safe="")
        list_url = (
            f"{self.supabase_url}/storage/v1/object/list/{bucket}"
        )

        with httpx.Client(timeout=30.0) as client:
            while True:
                response = client.post(
                    list_url,
                    headers=self._headers("application/json"),
                    json={
                        "prefix": "",
                        "limit": limit,
                        "offset": offset,
                        "sortBy": {
                            "column": "name",
                            "order": "asc"
                        }
                    }
                )

                response.raise_for_status()
                objects = response.json()

                for item in objects:
                    name = item.get("name", "")

                    if not name.endswith(".json"):
                        continue

                    document_id = name[:-5]
                    document = self.get_document(document_id)

                    if document is not None:
                        documents.append(document)

                offset += len(objects)

                if len(objects) < limit:
                    break

        return documents

    def get_all_documents(self) -> list[dict]:
        documents = self.load_all_documents()

        return [
            {
                "document_id": document["document_id"],
                "filename": document["filename"],
                "total_pages": document["total_pages"],
                "total_chunks": document["total_chunks"]
            }
            for document in documents
        ]
