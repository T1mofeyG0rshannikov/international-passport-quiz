from dataclasses import dataclass
from typing import Any

from entities.quiz import QuestionType


@dataclass
class AdapterField:
    type: QuestionType
    value: Any


@dataclass
class PDFFieldInterface:
    name: str
    label: str