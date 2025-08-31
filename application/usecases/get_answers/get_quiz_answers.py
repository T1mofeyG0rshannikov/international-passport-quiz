from questionnaire.dao import QuizDAO
from questionnaire.dto import AnswerDTO
from application.usecases.get_answers.get_question_answer import GetQuestionAnswer, get_quiz_answer


class GetQuizAnswers:
    def __init__(self, dao: QuizDAO, get_answer_usecase: GetQuestionAnswer) -> None:
        self.dao = dao
        self.getanswer = get_answer_usecase

    def __call__(self, page_id: int, quiz_result_id: int) -> list[AnswerDTO]:
        questions = self.dao.get_quiz_questions(page_id=page_id)
        return [
            self.getanswer(quiz_result_id, question) for question in questions
        ]
   

def get_quiz_answers(
    dao: QuizDAO = QuizDAO(),
    get_answer_usecase: GetQuestionAnswer = get_quiz_answer()
) -> GetQuizAnswers:
    return GetQuizAnswers(dao, get_answer_usecase)