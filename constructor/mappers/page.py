from constructor.models import Page, Question, QuestionMask
from django.db.models import QuerySet

from entities.quiz import OptionI, PageI, QuestionI, QuestionType
from django.core.exceptions import ObjectDoesNotExist

def get_json_options_grid_style(question: Question) -> str:
    if question.type == QuestionType.json:
        widths = [option.width for option in question.options.all()]

        return f'{"% ".join(map(str, widths))}%'
    return ""


def orm_to_question(q: Question) -> QuestionI:
    try:
        mask = q.mask.mask
    except ObjectDoesNotExist:
        mask = None

    return QuestionI(
        id=q.id,
        name=q.name,
        required=q.required,
        multiple=q.multiple,
        title=q.title,
        type=q.type,
        options_direction=q.options_direction,
        title_direction=q.title_direction,
        json_options_grid_style=get_json_options_grid_style(q),
        options=[
            OptionI(
                id=option.id,
                text=option.text,
                verbose_name=option.verbose_name,
            ) for option in q.options.all()
        ],
        max_options_count=q.max_options_count,
        multiple_options=[
            [OptionI(
                id=option.id,
                text=option.text + str(l),
                verbose_name=option.verbose_name
            ) for option in q.options.all()] for l in range(1, 6)
        ] if q.multiple else None,
        mask=mask,
    )


def orm_to_page(page: Page, questions: QuerySet[Question], max_steps: int) -> PageI:
    return PageI(
        id=page.id,
        name=page.name,
        title=page.title,
        columns_count=page.columns_count,
        next=page.next.name if page.next else None,
        questions=[
            orm_to_question(q) for q in questions
        ],
        max_steps=max_steps,
        instructions=page.instructions if page.instructions else ""
    )
