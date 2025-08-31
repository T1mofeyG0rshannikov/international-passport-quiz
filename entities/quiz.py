from dataclasses import dataclass
from typing import List, Optional

from enum import StrEnum


@dataclass
class OptionI:
    id: int
    text: str
    verbose_name: Optional[str] = None


class QuestionType(StrEnum):
    radio = "radio"
    checkbox = "checkbox"
    text = "text"
    number = "number"
    date = "date"
    json = "json"


class QuestionTypeVisisble(StrEnum):
    radio = "один вариант"
    checkbox = "несколько вариантов"
    text = "текстовое поле"
    number = "числовое поле"
    date = "дата"
    json = "JSON поле (задайте названия подполей в опциях)"


@dataclass
class QuestionI:
    id: int
    name: str
    title: str
    type: QuestionType
    title_direction: str
    options_direction: str
    mask: str
    json_options_grid_style: str = None
    required: bool = False
    multiple: bool = False
    options: list[OptionI] = None
    multiple_options: List[List[OptionI]] = None
    max_options_count: int = 3

    def __hash__(self):
        return hash(self.name)


@dataclass
class PageI:
    id: int
    name: str
    title: str
    questions: List[QuestionI]
    next: str = None
    max_steps: int = 1
    columns_count: int = 1
    instructions: str = None


@dataclass
class AnswerI:
    field: str
    value: str
