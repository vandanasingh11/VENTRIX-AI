import os
from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import PitchDeck, PitchSlide, GeneratedExport
from app.schemas.schemas import PitchSlideUpdate
from app.exports.generator import PresentationExporter


class DeckService:
    @staticmethod
    def get_deck(db: Session, validation_id: str) -> Optional[PitchDeck]:
        return db.query(PitchDeck).filter(
            PitchDeck.validation_id == validation_id
        ).first()

    @staticmethod
    def get_deck_by_id(db: Session, deck_id: str) -> Optional[PitchDeck]:
        deck = db.query(PitchDeck).filter(PitchDeck.id == deck_id).first()
        if not deck:
            deck = db.query(PitchDeck).filter(PitchDeck.validation_id == deck_id).first()
        return deck

    @staticmethod
    def update_slide(
        db: Session, deck_id: str, slide_id: str, updates: PitchSlideUpdate
    ) -> Optional[PitchSlide]:
        # Strictly scope slide lookup to the authorized deck
        slide = db.query(PitchSlide).filter(
            PitchSlide.pitch_deck_id == deck_id,
            PitchSlide.id == slide_id,
        ).first()
        if not slide and str(slide_id).isdigit():
            formatted_num = f"{int(slide_id):02d}"
            slide = db.query(PitchSlide).filter(
                PitchSlide.pitch_deck_id == deck_id,
                PitchSlide.slide_number == formatted_num,
            ).first()
        if not slide:
            return None

        for field, value in updates.model_dump(exclude_unset=True).items():
            setattr(slide, field, value)

        db.commit()
        db.refresh(slide)
        return slide

    @staticmethod
    def export_deck(db: Session, deck_id: str, export_type: str = "pptx") -> GeneratedExport:
        deck = DeckService.get_deck_by_id(db, deck_id)
        if not deck:
            raise ValueError(f"Deck with id '{deck_id}' not found.")

        slides = db.query(PitchSlide).filter(
            PitchSlide.pitch_deck_id == deck.id
        ).order_by(PitchSlide.slide_number.asc()).all()

        slides_data = [
            {
                "slide_number": s.slide_number,
                "slide_type": s.slide_type,
                "title": s.title,
                "subtitle": s.subtitle,
                "content_json": s.content_json,
                "speaker_notes": s.speaker_notes,
            }
            for s in slides
        ]

        startup_name = "Startup"
        if deck.validation_session and deck.validation_session.startup:
            startup_name = deck.validation_session.startup.startup_name

        normalized_type = export_type.lower().strip()
        if normalized_type == "pdf":
            file_path = PresentationExporter.generate_pdf(
                deck_id=deck.id,
                deck_title=deck.title,
                startup_name=startup_name,
                slides_data=slides_data,
            )
        else:
            normalized_type = "pptx"
            file_path = PresentationExporter.generate_deck(
                deck_id=deck.id,
                deck_title=deck.title,
                startup_name=startup_name,
                slides_data=slides_data,
            )

        file_size = os.path.getsize(file_path) if os.path.exists(file_path) else 0

        export_record = GeneratedExport(
            pitch_deck_id=deck.id,
            export_type=normalized_type,
            file_path=file_path,
            file_size=file_size,
        )
        db.add(export_record)
        db.commit()
        db.refresh(export_record)
        return export_record

    @staticmethod
    def get_export(db: Session, export_id: str) -> Optional[GeneratedExport]:
        return db.query(GeneratedExport).filter(GeneratedExport.id == export_id).first()
