from questionnaire.dao import QuizDAO
from entities.quiz import QuestionI, QuestionType
from questionnaire.dto import AnswerDTO
from application.usecases.get_answers.strategies import GetCheckboxFieldAnswer, GetDefaultFieldAnswer, GetFieldAnswerStrategy, GetJsonFieldAnswer


class GetQuestionAnswer:
    def __init__(self, dao: QuizDAO) -> None:
        self._strategies = {
            QuestionType.json: GetJsonFieldAnswer(dao),
            QuestionType.checkbox: GetCheckboxFieldAnswer(dao)
        }
        self._default_strategy = GetDefaultFieldAnswer(dao)

    def get_strategy(self, question_type: QuestionType) -> GetFieldAnswerStrategy:
        if question_type in self._strategies:
            return self._strategies[question_type]

        return self._default_strategy
    
    def __call__(self, quiz_result_id: int, question: QuestionI) -> AnswerDTO:
        strategy = self.get_strategy(question.type)

        return strategy.execute(question, quiz_result_id)


def get_quiz_answer(
    dao: QuizDAO = QuizDAO()
) -> GetQuestionAnswer:
    return GetQuestionAnswer(dao)
