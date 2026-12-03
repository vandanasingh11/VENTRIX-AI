import os
from pathlib import Path
from typing import List, Dict, Any, Optional
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from app.core.config import settings


class PresentationExporter:
    """
    Automated high-fidelity PPTX presentation generator for Ventrix AI.
    Builds 16:9 widescreen slides with dark navy technical palette and cyan accents.
    """

    # Color palette
    BG_DARK = RGBColor(5, 13, 23)       # #050D17
    PANEL_BLUE = RGBColor(11, 25, 40)   # #0B1928
    TEXT_CYAN = RGBColor(121, 215, 255) # #79D7FF
    TEXT_LIGHT = RGBColor(232, 243, 250)# #E8F3FA
    TEXT_MUTED = RGBColor(145, 169, 188)# #91A9BC
    ACCENT_TEAL = RGBColor(54, 199, 163)# #36C7A3

    @classmethod
    def generate_deck(
        cls,
        deck_id: str,
        deck_title: str,
        startup_name: str,
        slides_data: List[Dict[str, Any]],
    ) -> str:
        prs = Presentation()
        # Set 16:9 widescreen dimensions (13.33 x 7.5 inches)
        prs.slide_width = Inches(13.33)
        prs.slide_height = Inches(7.5)

        blank_slide_layout = prs.slide_layouts[6]

        for s_idx, slide_info in enumerate(slides_data):
            slide = prs.slides.add_slide(blank_slide_layout)

            # Slide Background
            background = slide.background
            fill = background.fill
            fill.solid()
            fill.fore_color.rgb = cls.BG_DARK

            # Header Top Bar Strip
            header_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(11.7), Inches(0.4))
            tf_hdr = header_box.text_frame
            tf_hdr.word_wrap = True
            p_hdr = tf_hdr.paragraphs[0]
            p_hdr.text = f"VENTRIX AI // MISSION CONTROL // {slide_info.get('slide_number', f'{s_idx+1:02d}')} // {slide_info.get('slide_type', 'ANALYSIS').upper()}"
            p_hdr.font.size = Pt(9)
            p_hdr.font.bold = True
            p_hdr.font.color.rgb = cls.TEXT_CYAN

            # Slide Title
            title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(11.7), Inches(0.8))
            tf_title = title_box.text_frame
            tf_title.word_wrap = True
            p_title = tf_title.paragraphs[0]
            p_title.text = slide_info.get("title", f"Slide {s_idx+1}")
            p_title.font.size = Pt(28)
            p_title.font.bold = True
            p_title.font.color.rgb = cls.TEXT_LIGHT

            # Subtitle
            subtitle_text = slide_info.get("subtitle") or slide_info.get("summary") or ""
            if subtitle_text:
                sub_box = slide.shapes.add_textbox(Inches(0.8), Inches(1.7), Inches(11.7), Inches(0.5))
                tf_sub = sub_box.text_frame
                tf_sub.word_wrap = True
                p_sub = tf_sub.paragraphs[0]
                p_sub.text = subtitle_text
                p_sub.font.size = Pt(13)
                p_sub.font.color.rgb = cls.TEXT_MUTED

            # Content Bullets / Body
            content_json = slide_info.get("content_json") or {}
            bullets = content_json.get("bullets", [])

            if bullets:
                content_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.4), Inches(7.5), Inches(4.2))
                tf_content = content_box.text_frame
                tf_content.word_wrap = True

                for b_idx, bullet in enumerate(bullets):
                    p_b = tf_content.add_paragraph() if b_idx > 0 else tf_content.paragraphs[0]
                    p_b.text = f"▪  {bullet}"
                    p_b.font.size = Pt(14)
                    p_b.font.color.rgb = cls.TEXT_LIGHT
                    p_b.space_after = Pt(12)

            # Metrics Sidebar Panel (Right Column)
            metrics = content_json.get("metrics", [])
            if metrics:
                metric_box = slide.shapes.add_textbox(Inches(8.8), Inches(2.4), Inches(3.7), Inches(4.2))
                tf_metric = metric_box.text_frame
                tf_metric.word_wrap = True

                p_m_hdr = tf_metric.paragraphs[0]
                p_m_hdr.text = "KEY TELEMETRY METRICS"
                p_m_hdr.font.size = Pt(10)
                p_m_hdr.font.bold = True
                p_m_hdr.font.color.rgb = cls.TEXT_CYAN
                p_m_hdr.space_after = Pt(14)

                for m in metrics:
                    p_lbl = tf_metric.add_paragraph()
                    p_lbl.text = m.get("label", "").upper()
                    p_lbl.font.size = Pt(9)
                    p_lbl.font.color.rgb = cls.TEXT_MUTED

                    p_val = tf_metric.add_paragraph()
                    p_val.text = str(m.get("value", ""))
                    p_val.font.size = Pt(20)
                    p_val.font.bold = True
                    p_val.font.color.rgb = cls.ACCENT_TEAL
                    p_val.space_after = Pt(10)

            # Speaker Notes
            notes = slide_info.get("speaker_notes", "")
            if notes and hasattr(slide, "notes_slide"):
                slide.notes_slide.notes_text_frame.text = notes

        # Save to exports storage directory
        settings.EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
        file_name = f"Ventrix_AI_Deck_{deck_id[:8]}.pptx"
        output_path = settings.EXPORTS_DIR / file_name
        prs.save(str(output_path))

        return str(output_path)

    @classmethod
    def generate_pdf(
        cls,
        deck_id: str,
        deck_title: str,
        startup_name: str,
        slides_data: List[Dict[str, Any]],
    ) -> str:
        from reportlab.pdfgen import canvas
        from reportlab.lib.colors import HexColor

        settings.EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
        file_name = f"Ventrix_AI_Deck_{deck_id[:8]}.pdf"
        output_path = settings.EXPORTS_DIR / file_name

        # 16:9 widescreen dimensions in points (960 x 540)
        PAGE_WIDTH = 960
        PAGE_HEIGHT = 540

        c = canvas.Canvas(str(output_path), pagesize=(PAGE_WIDTH, PAGE_HEIGHT))

        for s_idx, slide in enumerate(slides_data):
            # Background
            c.setFillColor(HexColor("#050D17"))
            c.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)

            # Top Header Bar
            c.setFillColor(HexColor("#79D7FF"))
            c.setFont("Helvetica-Bold", 10)
            c.drawString(
                50,
                505,
                f"VENTRIX AI // MISSION CONTROL // SLIDE {slide.get('slide_number', f'{s_idx+1:02d}')} // {slide.get('slide_type', 'ANALYSIS').upper()}"
            )

            # Title
            c.setFillColor(HexColor("#E8F3FA"))
            c.setFont("Helvetica-Bold", 24)
            c.drawString(50, 465, slide.get("title", f"Slide {s_idx+1}"))

            # Subtitle
            sub = slide.get("subtitle") or slide.get("summary") or ""
            if sub:
                c.setFillColor(HexColor("#91A9BC"))
                c.setFont("Helvetica", 12)
                c.drawString(50, 440, sub[:110])

            # Divider line
            c.setStrokeColor(HexColor("#23465E"))
            c.setLineWidth(1)
            c.line(50, 425, 910, 425)

            # Left column: Content Bullets
            content_json = slide.get("content_json") or {}
            bullets = content_json.get("bullets", [])
            y_pos = 390
            c.setFillColor(HexColor("#D8E3F6"))
            c.setFont("Helvetica", 12)
            for b in bullets:
                # Wrap bullet text cleanly
                bullet_text = f"▪  {b}"
                if len(bullet_text) > 75:
                    c.drawString(50, y_pos, bullet_text[:75])
                    y_pos -= 16
                    c.drawString(65, y_pos, bullet_text[75:140])
                else:
                    c.drawString(50, y_pos, bullet_text)
                y_pos -= 26

            # Right column: Key Telemetry Metrics panel
            metrics = content_json.get("metrics", [])
            if metrics:
                c.setFillColor(HexColor("#0B1928"))
                c.setStrokeColor(HexColor("#23465E"))
                c.rect(640, 100, 270, 310, fill=1, stroke=1)

                c.setFillColor(HexColor("#79D7FF"))
                c.setFont("Helvetica-Bold", 11)
                c.drawString(660, 380, "KEY TELEMETRY METRICS")

                m_y = 345
                for m in metrics:
                    c.setFillColor(HexColor("#91A9BC"))
                    c.setFont("Helvetica", 9)
                    c.drawString(660, m_y, m.get("label", "").upper())

                    c.setFillColor(HexColor("#36C7A3"))
                    c.setFont("Helvetica-Bold", 18)
                    c.drawString(660, m_y - 20, str(m.get("value", "")))
                    m_y -= 50

            # Footer
            c.setFillColor(HexColor("#506B82"))
            c.setFont("Helvetica", 8)
            c.drawString(50, 25, f"CONFIDENTIAL // VENTRIX AI DILIGENCE ARCHIVE // {startup_name.upper()}")
            c.drawRightString(910, 25, f"PAGE {s_idx+1} OF {len(slides_data)}")

            c.showPage()

        c.save()
        return str(output_path)
