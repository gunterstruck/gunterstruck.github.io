"""Sockensortierer MVP — local FastAPI web app.

Images are sent to OpenAI only when the user starts an actual analysis. Images
are not written to disk by this app. A synthetic offline demo is available.
"""
from __future__ import annotations

import base64
from io import BytesIO
import hmac
import math
import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, HTTPException, UploadFile, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image, ImageDraw, ImageFont, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field
import networkx as nx

ROOT = Path(__file__).parent
MAX_UPLOAD = 12 * 1024 * 1024
MAX_SIDE = 2400
MODEL = os.environ.get("OPENAI_VISION_MODEL", "gpt-5.4-mini")
Image.MAX_IMAGE_PIXELS = 30_000_000

app = FastAPI(title="Sockensortierer", version="0.3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://gunterstruck.github.io"],
    allow_credentials=False,
    allow_methods=["POST"],
    allow_headers=["X-Sockmatch-Code", "Content-Type"],
)


class SockBox(BaseModel):
    x: int = Field(ge=0, le=1000)
    y: int = Field(ge=0, le=1000)
    w: int = Field(ge=1, le=1000)
    h: int = Field(ge=1, le=1000)
    color: str
    fabric: str
    wear: str
    notable_details: str


class Detection(BaseModel):
    socks: list[SockBox]
    photo_quality: str


class PairRating(BaseModel):
    a: int = Field(ge=1)
    b: int = Field(ge=1)
    similarity: int = Field(ge=0, le=100)
    reason: str


class PairRatings(BaseModel):
    suggestions: list[PairRating]
    ambiguities: list[str]


DETECTION_PROMPT = """Du bist ein präziser visueller Objektdetektor für Wäschefotos.
Identifiziere JEDEN einzelnen sichtbaren Socke (auch bei nahezu identischer Farbe).
Gib pro Socke ein möglichst enges achsenparalleles Begrenzungsrechteck zurück.
Koordinaten: x, y, w, h in 0..1000 relativ zu Breite/Höhe des GESAMTEN Bildes;
x,y sind die obere linke Ecke. x+w sowie y+h dürfen 1000 nicht überschreiten.
Keine Paarbildung in diesem Schritt. Keine Socken erfinden. Bei Überlappung
separate Rechtecke soweit sichtbar. Beschreibe Farbe, Gewebe, sichtbare
Abnutzung, Pilling, Bündchen, Nähte und markante Merkmale nur soweit erkennbar.
WICHTIG: Visuelle Koordinaten sind Schätzungen und nicht pixelgenau.
Antwort ausschließlich im vorgegebenen strukturierten Format."""

PAIRING_PROMPT = """Du bist ein hochpräziser visueller Sockensortierer.
Du bekommst dasselbe Foto mit nummerierten Socken sowie eine Detailtafel mit
jeder Socke separat in gleicher Nummerierung. Vergleiche besonders Farbnuancen,
Gewebe, Pilling, Löcher, Abnutzung, Form, Bündchen, Streifen und Nähte.

Erstelle für JEDE Socke bis zu drei plausible Partnersockenkandidaten (ohne
Doppelungen desselben ungeordneten Paares). Gib für jedes vorgeschlagene Paar
einen heuristischen Ähnlichkeitswert 0..100; dieser Wert ist KEINE kalibrierte
Wahrscheinlichkeit. Bewerte vorsichtig: 90+ nur bei wirklich einzigartigen
visuellen Gemeinsamkeiten; 70-89 bei passabler Evidenz; 50-69 bei schwacher
Evidenz. Nenne nur sichtbare Merkmale, keine Fantasiebehauptungen.
Wenn mehrere Socken kaum zu unterscheiden sind, benenne die Mehrdeutigkeit.
Keine endgültige Gruppierung nötig; die Anwendung optimiert sie separat.
Ausgabe nur als strukturiertes JSON. Maximal 24 Socken.
"""


def score_pairs(n: int, suggestions: list[dict], min_similarity: int = 62) -> tuple[list[dict], list[int]]:
    """Global optimum of disjoint, optional pairs (not greedy matching)."""
    if not 0 <= n <= 24:
        raise ValueError("Es sind höchstens 24 Socken möglich.")
    best: dict[tuple[int, int], dict] = {}
    for item in suggestions:
        try:
            a, b, s = int(item["a"]), int(item["b"]), int(item["similarity"])
        except (TypeError, KeyError, ValueError):
            continue
        if a == b or not (1 <= a <= n and 1 <= b <= n and 0 <= s <= 100):
            continue
        a, b = sorted((a, b))
        if s < min_similarity:
            continue
        key = (a, b)
        if key not in best or s > best[key]["similarity"]:
            best[key] = {"a": a, "b": b, "similarity": s, "reason": str(item.get("reason", ""))[:350]}
    graph = nx.Graph()
    graph.add_nodes_from(range(1, n + 1))
    for (a, b), proposal in best.items():
        # Strong matches outweigh multiple marginal matches. Pair count still matters.
        graph.add_edge(a, b, weight=(proposal["similarity"] - 50) ** 2)
    edges = nx.algorithms.matching.max_weight_matching(graph, maxcardinality=False, weight="weight")
    result = [best[tuple(sorted((a, b)))] for a, b in edges]
    result.sort(key=lambda x: (-x["similarity"], x["a"], x["b"]))
    assigned = {idx for p in result for idx in (p["a"], p["b"])}
    unmatched = [i for i in range(1, n + 1) if i not in assigned]
    return result, unmatched


def image_to_data_url(img: Image.Image, quality: int = 90) -> str:
    buf = BytesIO()
    img.convert("RGB").save(buf, format="JPEG", quality=quality, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def read_image(raw: bytes) -> Image.Image:
    if len(raw) > MAX_UPLOAD:
        raise HTTPException(413, "Datei ist zu groß (maximal 12 MB).")
    try:
        with Image.open(BytesIO(raw)) as source:
            if source.format not in {"JPEG", "PNG", "WEBP"}:
                raise HTTPException(415, "Nur JPEG, PNG oder WEBP sind erlaubt.")
            img = ImageOps.exif_transpose(source).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise HTTPException(415, "Das Bild konnte nicht gelesen werden.")
    if max(img.size) > MAX_SIDE:
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
    if min(img.size) < 220:
        raise HTTPException(422, "Das Foto ist zu klein. Bitte ein größeres Foto verwenden.")
    return img


def validate_boxes(detected: list[SockBox]) -> list[dict]:
    socks = []
    for sock in detected:
        d = sock.model_dump()
        d["w"] = max(1, min(d["w"], 1000 - d["x"]))
        d["h"] = max(1, min(d["h"], 1000 - d["y"]))
        # If out of bounds the model's coordinate guess isn't usable.
        if d["w"] <= 5 or d["h"] <= 5:
            continue
        socks.append(d)
    socks.sort(key=lambda d: (d["y"] // 125, d["x"]))
    # Assign IDs based on stable spatial order.
    for i, sock in enumerate(socks, 1):
        sock["id"] = i
    return socks


def annotated_image(img: Image.Image, socks: list[dict]) -> Image.Image:
    canvas = img.copy()
    dr = ImageDraw.Draw(canvas)
    W, H = canvas.size
    font = ImageFont.load_default(size=max(14, int(W / 75)))
    width = max(3, W // 400)
    for sock in socks:
        x = int(sock["x"] * W / 1000)
        y = int(sock["y"] * H / 1000)
        w = int(sock["w"] * W / 1000)
        h = int(sock["h"] * H / 1000)
        dr.rectangle((x, y, x + w, y + h), outline="#ffcc44", width=width)
        label = f"#{sock['id']}"
        bb = dr.textbbox((0, 0), label, font=font)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        tx, ty = max(0, x), max(0, y - th - 12)
        dr.rounded_rectangle((tx, ty, tx + tw + 14, ty + th + 10), radius=5, fill="#122335")
        dr.text((tx + 7, ty + 2), label, fill="white", font=font)
    return canvas


def contact_sheet(img: Image.Image, socks: list[dict]) -> Image.Image:
    count = len(socks)
    cell_w, cell_h, cols = 250, 275, 4
    rows = math.ceil(count / cols)
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), "#f0f2f5")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=23)
    W, H = img.size
    for index, sock in enumerate(socks):
        x = max(0, int(sock["x"] * W / 1000) - 16)
        y = max(0, int(sock["y"] * H / 1000) - 16)
        x2 = min(W, int((sock["x"] + sock["w"]) * W / 1000) + 16)
        y2 = min(H, int((sock["y"] + sock["h"]) * H / 1000) + 16)
        crop = img.crop((x, y, max(x + 1, x2), max(y + 1, y2)))
        crop.thumbnail((226, 233), Image.Resampling.LANCZOS)
        left = (index % cols) * cell_w
        top = (index // cols) * cell_h
        sheet.paste(crop, (left + (cell_w - crop.width) // 2, top + 30 + (233 - crop.height) // 2))
        draw.text((left + 11, top + 4), f"Socke {sock['id']}", fill="#14283a", font=font)
    return sheet


def call_vision(img: Image.Image) -> tuple[list[dict], list[dict], list[str], str]:
    from openai import OpenAI

    client = OpenAI(timeout=120.0, max_retries=1)
    photo = image_to_data_url(img, 92)
    detector = client.responses.parse(
        model=MODEL,
        store=False,
        input=[
            {"role": "system", "content": DETECTION_PROMPT},
            {"role": "user", "content": [{"type": "input_text", "text": "Analysiere dieses Foto. Maximal 24 Socken."},
                                          {"type": "input_image", "image_url": photo, "detail": "high"}]},
        ],
        text_format=Detection,
    )
    detected = detector.output_parsed
    if detected is None:
        raise ValueError("Das Erkennungsmodell hat kein auswertbares Ergebnis geliefert.")
    socks = validate_boxes(detected.socks)
    if not socks:
        raise ValueError("Keine einzelne Socke erkannt. Bitte neu fotografieren.")
    if len(socks) > 24:
        raise ValueError("Mehr als 24 Socken erkannt. Bitte auf zwei Fotos aufteilen.")
    if len(socks) == 1:
        return socks, [], ["Nur eine Socke erkannt."], detected.photo_quality
    labeled_photo = image_to_data_url(annotated_image(img, socks))
    detail_photo = image_to_data_url(contact_sheet(img, socks), 90)
    raters = client.responses.parse(
        model=MODEL,
        store=False,
        input=[
            {"role": "system", "content": PAIRING_PROMPT},
            {"role": "user", "content": [
                {"type": "input_text", "text": f"Es sind exakt {len(socks)} erkannte Socken nummeriert. Analysiere die visuellen Ähnlichkeiten; berichte auch Unsicherheiten."},
                {"type": "input_image", "image_url": labeled_photo, "detail": "high"},
                {"type": "input_image", "image_url": detail_photo, "detail": "high"},
            ]},
        ],
        text_format=PairRatings,
    )
    ratings = raters.output_parsed
    if ratings is None:
        raise ValueError("Die Paaranalyse hat kein auswertbares Ergebnis geliefert.")
    return socks, [p.model_dump() for p in ratings.suggestions], ratings.ambiguities, detected.photo_quality


@app.get("/")
def home():
    return FileResponse(ROOT / "static" / "index.html")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze(photo: UploadFile = File(...), x_sockmatch_code: str = Header(default="")):
    # Guard the paid API. A private access code is required on every deployment.
    expected_code = os.environ.get("SOCKMATCH_ACCESS_CODE", "")
    if not expected_code or len(expected_code) < 12:
        raise HTTPException(503, "Ein sicherer SOCKMATCH_ACCESS_CODE fehlt auf dem Server.")
    if not hmac.compare_digest(x_sockmatch_code, expected_code):
        raise HTTPException(401, "Zugangscode falsch oder fehlt.")
    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(503, "OPENAI_API_KEY fehlt. Öffne zunächst den Demo-Modus oder richte den API-Schlüssel auf dem Server ein.")
    raw = await photo.read(MAX_UPLOAD + 1)
    img = read_image(raw)
    try:
        socks, suggestions, ambiguities, photo_quality = call_vision(img)
    except (ValueError,) as exc:
        raise HTTPException(422, str(exc)) from exc
    except Exception as exc:
        # Do not expose file data, system prompts or potential credentials in exceptions.
        raise HTTPException(502, f"KI-Anfrage fehlgeschlagen ({type(exc).__name__}). Prüfe Modellzugang und API-Konfiguration.") from exc
    pairs, unmatched = score_pairs(len(socks), suggestions)
    return {
        "image": image_to_data_url(img),
        "socks": socks,
        "pairs": pairs,
        "unmatched": unmatched,
        "alternatives": suggestions,
        "ambiguities": ambiguities,
        "photo_quality": photo_quality,
        "demo": False,
    }


def synthetic_demo():
    """Explicitly illustrated offline UI demo, not an AI inference."""
    W, H = 1200, 820
    img = Image.new("RGB", (W, H), "#e7e5df")
    dr = ImageDraw.Draw(img)
    groups = [
        ("#27292c", "dunkelgrau", "leichtes Pilling"),
        ("#263246", "blaugrau", "abgeriebenes Bündchen"),
        ("#3b3c42", "anthrazit", "unauffällig"),
        ("#1d2625", "schwarzgrün", "leicht verblasste Ferse"),
        ("#434048", "grauviolett", "leichte Fusselbildung"),
    ]
    # Two socks per type, placed at deliberately mixed positions.
    type_order = [0, 1, 2, 3, 4, 0, 4, 1, 3, 2]
    socks = []
    for index, typ in enumerate(type_order):
        col, row = index % 5, index // 5
        ox, oy = 35 + col * 235, 60 + row * 370
        color, label, wear = groups[typ]
        # Stylized sock outline with distinct upright ribbing and horizontal foot.
        poly = [(ox + 68, oy + 15), (ox + 136, oy + 15), (ox + 136, oy + 165),
                (ox + 167, oy + 206), (ox + 183, oy + 244), (ox + 165, oy + 275),
                (ox + 113, oy + 282), (ox + 58, oy + 225), (ox + 38, oy + 180),
                (ox + 48, oy + 140), (ox + 68, oy + 140)]
        dr.polygon(poly, fill=color)
        dr.line((ox + 68, oy + 45, ox + 136, oy + 45), fill="#7b797b", width=3)
        for i in range(4):
            xx = ox + 80 + i * 12
            dr.line((xx, oy + 17, xx, oy + 37), fill="#707277", width=1)
        # Illustrative wear dots; not used for inference.
        for k in range(11):
            xx = ox + 64 + (k * 19 + typ * 7) % 85
            yy = oy + 177 + (k * 13) % 57
            dr.ellipse((xx, yy, xx + 2, yy + 2), fill="#85848a")
        socks.append({"id": index + 1, "x": int((ox + 30) / W * 1000),
                      "y": int((oy + 5) / H * 1000), "w": int(160 / W * 1000),
                      "h": int(285 / H * 1000), "color": label, "fabric": "Rippstrick",
                      "wear": wear, "notable_details": "Illustration zur Demonstration"})
    partners = [(1, 6, 95), (2, 8, 91), (3, 10, 86), (4, 9, 83), (5, 7, 94)]
    proposals = [{"a": a, "b": b, "similarity": s, "reason": "Gleiche Farbe und ähnliche Form (Demo-Daten)."} for a,b,s in partners]
    pairs, unmatched = score_pairs(len(socks), proposals)
    return {"image": image_to_data_url(img), "socks": socks, "pairs": pairs,
            "unmatched": unmatched, "alternatives": proposals,
            "ambiguities": ["Dies ist eine gezeichnete Demonstration, keine echte KI-Bildanalyse."],
            "photo_quality": "Illustratives Testbild", "demo": True}


@app.get("/api/demo")
def demo():
    return synthetic_demo()