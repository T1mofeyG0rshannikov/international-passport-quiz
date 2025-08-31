from typing import List
from constructor.models import Option, Page, Question
from entities.quiz import AnswerI, OptionI, PageI, QuestionI
from questionnaire.models import Answer


class QuizDAO:
    def get_q_pages(self, questionnaire_id: int) -> List[PageI]:
        return Page.objects.filter(questionnaire_id=questionnaire_id)

    def get_options(self, question_id: int) -> List[OptionI]:
        return Option.objects.filter(question_id=question_id)

    def get_answers(self, quiz_result_id: int, fields: List[str]) -> List[str]:
        return list(Answer.objects.filter(quiz_result_id=quiz_result_id, field__in=fields).exclude(value="").values_list("value", flat=True))

    def get_answer(self, quiz_result_id: int, field: str) -> AnswerI:
        try:
            return Answer.objects.get(quiz_result_id=quiz_result_id, field=field).value
        except Answer.DoesNotExist:
            return None

    def get_quiz_questions(self, page_id: int) -> List[QuestionI]:
        return Question.objects.filter(page_questions__page_id=page_id).order_by("page_questions__my_order")
    
    def get_questions(self, questionnaire_id: int) -> List[QuestionI]:
        return Question.objects.filter(page_questions__page__questionnaire_id=questionnaire_id)
