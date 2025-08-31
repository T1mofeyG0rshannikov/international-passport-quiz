from typing import List
from entities.quiz import QuestionType
from dataclasses import dataclass


@dataclass
class InstructionFieldDTO:
    type: QuestionType
    value: str = None
    title: str = None


@dataclass
class InstructionPageDTO:
    id: int
    name: str
    title: str
    max_steps: int
    fields: List[InstructionFieldDTO]
    description: str = None
    image: str = None
    next: str = None