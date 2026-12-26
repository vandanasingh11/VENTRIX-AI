import os
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.config import settings
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_deck, get_owned_export
from app.models.models import User
from app.schemas.schemas import (
    PitchDeckResponse,
    PitchSlideUpdate,
    PitchSlideResponse,
    ExportJobCreate,
    ExportJobResponse,
)
from app.services.deck_service import DeckService

router = APIRouter(tags=["Pitch Decks & Exports"])


@router.get("/decks/{deck_id}", response_model=PitchDeckResponse)
def get_deck(
    deck_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deck = get_owned_deck(db, deck_id, current_user)
    slides_resp = [PitchSlideResponse.model_validate(s) for s in deck.slides]
    resp = PitchDeckResponse.model_validate(deck)
    resp.slides = slides_resp
    return resp


@router.put("/decks/{deck_id}/slides/{slide_id}", response_model=PitchSlideResponse)
def update_slide(
    deck_id: str,
    slide_id: str,
    updates: PitchSlideUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deck = get_owned_deck(db, deck_id, current_user)
    slide = DeckService.update_slide(db, deck.id, slide_id, updates)
    if not slide:
        raise HTTPException(status_code=404, detail="Slide not found.")
    return slide


@router.post("/decks/{deck_id}/exports", response_model=ExportJobResponse, status_code=status.HTTP_201_CREATED)
def export_presentation(
    deck_id: str,
    req: ExportJobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deck = get_owned_deck(db, deck_id, current_user)
    try:
        export_record = DeckService.export_deck(db, deck.id, export_type=req.export_type)
        return ExportJobResponse(
            id=export_record.id,
            pitch_deck_id=export_record.pitch_deck_id,
            export_type=export_record.export_type,
            file_path=export_record.file_path,
            file_size=export_record.file_size,
            download_url=f"/api/v1/exports/{export_record.id}/download",
            created_at=export_record.created_at,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export generation failed: {str(e)}")


@router.get("/exports/{export_id}", response_model=ExportJobResponse)
def get_export_status(
    export_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    export_record = get_owned_export(db, export_id, current_user)
    return ExportJobResponse(
        id=export_record.id,
        pitch_deck_id=export_record.pitch_deck_id,
        export_type=export_record.export_type,
        file_path=export_record.file_path,
        file_size=export_record.file_size,
        download_url=f"/api/v1/exports/{export_record.id}/download",
        created_at=export_record.created_at,
    )


@router.get("/exports/{export_id}/download")
def download_export_file(
    export_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    export_record = get_owned_export(db, export_id, current_user)
    if not export_record.file_path or not os.path.exists(export_record.file_path):
        raise HTTPException(status_code=404, detail="Export artifact file not found on disk.")

    resolved_path = Path(export_record.file_path).resolve()
    exports_root = settings.EXPORTS_DIR.resolve()
    if exports_root not in resolved_path.parents and resolved_path != exports_root:
        raise HTTPException(status_code=403, detail="Invalid export artifact path.")

    filename = resolved_path.name
    media_type = (
        "application/pdf"
        if export_record.export_type.lower() == "pdf"
        else "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )
    return FileResponse(
        path=str(resolved_path),
        media_type=media_type,
        filename=filename,
    )
