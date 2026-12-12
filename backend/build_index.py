"""Script one-shot para indexar TPCA 2025 en Firestore vector search.

Uso:
    python build_index.py --pdf ../../tpca-2025-2.pdf

Requiere:
    - GEMINI_API_KEY o ADC con GOOGLE_CLOUD_PROJECT
    - GOOGLE_CLOUD_PROJECT con Firestore habilitado
    - Firestore vector index creado (ver instrucciones al pie)

Crear el índice de vectores en Firestore (una sola vez):
    gcloud firestore indexes composite create \
        --collection-group=tpca_chunks \
        --query-scope=COLLECTION \
        --field-config field-path=embedding,vector-config='{"dimension":"768","flat": {}}'
"""

from __future__ import annotations

import argparse
import logging
import os
import sys
from pathlib import Path

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger("build_index")

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PDF = ROOT / "tpca-2025-2.pdf"


def main() -> None:
    parser = argparse.ArgumentParser(description="Indexa TPCA 2025 en Firestore")
    parser.add_argument("--pdf", default=str(DEFAULT_PDF), help="Ruta al PDF TPCA")
    parser.add_argument("--clear", action="store_true", help="Eliminar chunks previos antes de indexar")
    parser.add_argument("--dry-run", action="store_true", help="Solo extrae filas, no sube a Firestore")
    args = parser.parse_args()

    pdf_path = Path(args.pdf)
    if not pdf_path.exists():
        logger.error("PDF no encontrado: %s", pdf_path)
        sys.exit(1)

    # Cargar .env si existe
    env_file = ROOT / ".env"
    if env_file.exists():
        from dotenv import load_dotenv
        load_dotenv(env_file, override=False)

    from rag import extract_food_rows, embed_texts, FIRESTORE_COLLECTION

    logger.info("Extrayendo alimentos de %s …", pdf_path)
    rows = extract_food_rows(str(pdf_path))
    logger.info("Filas extraídas: %d", len(rows))

    if args.dry_run:
        for r in rows[:5]:
            print(r["text"])
        logger.info("Dry-run completado — no se subió nada a Firestore.")
        return

    texts = [r["text"] for r in rows]
    logger.info("Generando embeddings con Gemini text-embedding-004 …")
    embeddings = embed_texts(texts)
    logger.info("Embeddings generados: %d", len(embeddings))

    # Subir a Firestore
    from google.cloud import firestore
    from google.cloud.firestore_v1.vector import Vector

    project = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("FIREBASE_PROJECT_ID")
    db = firestore.Client(project=project)
    col = db.collection(FIRESTORE_COLLECTION)

    if args.clear:
        logger.info("Eliminando chunks previos …")
        for doc in col.stream():
            doc.reference.delete()
        logger.info("Colección limpiada.")

    batch = db.batch()
    batch_count = 0
    total = 0

    for row, emb in zip(rows, embeddings):
        doc_ref = col.document()
        batch.set(doc_ref, {
            "text": row["text"],
            "nombre": row["nombre"],
            "grupo": row["grupo"],
            "hierro_mg": row.get("hierro_mg"),
            "proteinas_g": row.get("proteinas_g"),
            "vitamina_c_mg": row.get("vitamina_c_mg"),
            "calcio_mg": row.get("calcio_mg"),
            "source": row["source"],
            "embedding": Vector(emb),
        })
        batch_count += 1
        total += 1

        if batch_count >= 400:  # límite de Firestore por batch
            batch.commit()
            logger.info("Subidos %d documentos …", total)
            batch = db.batch()
            batch_count = 0

    if batch_count > 0:
        batch.commit()

    logger.info("✓ Indexación completa: %d documentos en colección '%s'", total, FIRESTORE_COLLECTION)
    logger.info(
        "\nPara crear el índice vectorial en Firestore ejecuta:\n"
        "  gcloud firestore indexes composite create \\\n"
        "    --collection-group=tpca_chunks \\\n"
        "    --query-scope=COLLECTION \\\n"
        "    --field-config field-path=embedding,vector-config='{\"dimension\":\"768\",\"flat\": {}}'"
    )


if __name__ == "__main__":
    main()
