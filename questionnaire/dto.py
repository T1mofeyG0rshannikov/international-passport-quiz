from dataclasses import dataclass
from typing import List


@dataclass
class AnswerDTO:
    title: str
    value: str | List[str]