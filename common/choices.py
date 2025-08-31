from enum import StrEnum
from typing import List


def orm_choices_from_enum(enum: StrEnum) -> List[tuple[str]]:
    return [
        (field.name, field.value) for field in enum
    ]
