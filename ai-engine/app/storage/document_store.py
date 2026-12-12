
import json
from pathlib import Path


class DocumentStore:

    def __init__(self, storage_dir=None):

        if storage_dir is None:
            project_root = Path(__file__).resolve().parents[2]
            storage_dir = project_root / "storage"

        self.storage_dir = Path(storage_dir)
        self.storage_dir.mkdir(parents=True, exist_ok=True)

    def save_document(self, document: dict) -> None:

        document_id = document.get("document_id")

        if not document_id:
            raise ValueError("Document ID is required.")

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

    def load_all_documents(self) -> list[dict]:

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

    def get_document(self, document_id: str) -> dict | None:

        if not document_id or Path(document_id).name != document_id:
            raise ValueError("Invalid document ID.")

        file_path = self.storage_dir / f"{document_id}.json"

        if not file_path.exists():
            return None

        with file_path.open("r", encoding="utf-8") as file:
            return json.load(file)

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
