from entities.quiz import QuestionType
from questionnaire.dao import QuizDAO


class GetQuizFields:
    def __init__(self, dao: QuizDAO) -> None:
        self.dao = dao

    def __call__(self, questionnaire_id: int):
        fields = []
        labels = []
        questions = self.dao.get_questions(questionnaire_id)

        for question in questions:
            if question.type == QuestionType.json:
                options = self.dao.get_options(question_id=question.id)
                
                fields.extend([option.text for option in options])
                labels.extend([option.verbose_name for option in options])
            else:
                fields.append(question.name)
                labels.append(question.title)

        return fields, labels


def get_quiz_fields(
    dao: QuizDAO = QuizDAO()
) -> GetQuizFields:
    return GetQuizFields(dao)