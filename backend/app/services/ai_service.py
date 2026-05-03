from __future__ import annotations

import logging

from openai import OpenAI

from app.config import settings

logger = logging.getLogger(__name__)


class AIService:
    def __init__(self) -> None:
        self.provider = settings.ai_provider.lower()
        self.client = OpenAI(api_key=settings.openai_api_key) if settings.openai_api_key else None

    def summarize(self, content: str) -> str:
        prompt = f"Resume este texto en espanol, en 3-5 lineas claras:\n\n{content}"
        return self._complete(prompt, fallback=self._mock_summary(content))

    def rewrite(self, content: str, style: str) -> str:
        prompt = (
            "Reescribe el siguiente texto en espanol.\n"
            f"Estilo solicitado: {style}.\n"
            "Devuelve solo el texto reescrito.\n\n"
            f"{content}"
        )
        return self._complete(prompt, fallback=self._mock_rewrite(content, style))

    def extract_todos(self, content: str) -> list[str]:
        prompt = (
            "Extrae tareas accionables del texto y devuelvelas como lineas con guion (-). "
            "Maximo 8 tareas.\n\n"
            f"{content}"
        )
        raw = self._complete(prompt, fallback=self._mock_todos(content))
        todos = [line.strip("- ").strip() for line in raw.splitlines() if line.strip()]
        return [t for t in todos if t]

    def _complete(self, prompt: str, fallback: str) -> str:
        if self.provider != "openai" or not self.client:
            return fallback

        try:
            response = self.client.chat.completions.create(
                model=settings.openai_model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
            )
            text = response.choices[0].message.content
            return text.strip() if text else fallback
        except Exception as exc:
            # Keep UX stable if provider is down, out of quota, or key is invalid.
            logger.warning("OpenAI request failed, using fallback response: %s", exc)
            return fallback

    @staticmethod
    def _mock_summary(content: str) -> str:
        trimmed = " ".join(content.split())
        if len(trimmed) <= 220:
            return f"Resumen rapido: {trimmed}"
        return f"Resumen rapido: {trimmed[:220]}..."

    @staticmethod
    def _mock_rewrite(content: str, style: str) -> str:
        if style.lower() == "formal":
            return f"Version formal:\n{content}"
        if style.lower() == "corto":
            return content[: min(240, len(content))]
        return f"Version clara:\n{content}"

    @staticmethod
    def _mock_todos(content: str) -> str:
        chunks = [c.strip() for c in content.split(".") if c.strip()]
        picks = chunks[:5] if chunks else [content.strip()]
        return "\n".join(f"- {p}" for p in picks if p)


ai_service = AIService()

