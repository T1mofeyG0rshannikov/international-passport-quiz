from abc import abstractmethod
from questionnaire.dao import QuizDAO
from entities.quiz import QuestionI
from questionnaire.dto import AnswerDTO


class GetFieldAnswerStrategy:
    @abstractmethod
    def execute(self, question: QuestionI, quiz_result_id: int) -> AnswerDTO:
        ...


class GetJsonFieldAnswer(GetFieldAnswerStrategy):
    def __init__(self, dao: QuizDAO) -> None:
        self.dao = dao

    def execute(self, question: QuestionI, quiz_result_id: int) -> AnswerDTO:
        options = self.dao.get_options(question_id=question.id)
        values = []
        if question.multiple:
            for i in range(5):
                fields = [option.text + str(i) for option in options]
                values.append(
                    "; ".join(self.dao.get_answers(quiz_result_id, fields))
                )
        else:
            fields = [option.text for option in options]

        title = "; ".join([option.verbose_name for option in options])
        values.append(
            "; ".join(self.dao.get_answers(quiz_result_id, fields))
        )

        return AnswerDTO(
            title=title,
            value=values
        )


class GetCheckboxFieldAnswer(GetFieldAnswerStrategy):
    def __init__(self, dao: QuizDAO) -> None:
        self.dao = dao

    def execute(self, question: QuestionI, quiz_result_id: int) -> AnswerDTO:
        answers = self.dao.get_answers(quiz_result_id, [question.name])

        return AnswerDTO(
            title=question.title,
            value='; '.join(answers)
        )


class GetDefaultFieldAnswer(GetFieldAnswerStrategy):
    def __init__(self, dao: QuizDAO) -> None:
        self.dao = dao

    def execute(self, question: QuestionI, quiz_result_id: int) -> AnswerDTO:
        answer = self.dao.get_answer(quiz_result_id=int(quiz_result_id), field=question.name)

        return AnswerDTO(
            title=question.title,
            value=answer if answer is not None else ''
        )