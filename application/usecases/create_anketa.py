from typing import Any
from anketa.dto import AdapterField
from anketa.exceptions import PDFTemplateNotFoundError
from anketa.pdf_service import PdfService
from anketa.models import PDFTemplate, QuizPdfFieldAdapter, RadioAdapter
from constructor.models import Option, Question
from entities.quiz import QuestionType
from questionnaire.dao import QuizDAO
from questionnaire.models import QuizResult


class CreateAnketa:
    def __init__(self, dao: QuizDAO) -> None:
        self.dao = dao

    def get_value(
        self,
        quiz_result: QuizResult,
        field: str,
        question_type: QuestionType,
        adapter: QuizPdfFieldAdapter
    ) -> str:
        answer = self.dao.get_answer(quiz_result_id=quiz_result.id, field=field)
        if answer is None:
            return None

        value = answer
        if question_type == QuestionType.radio:
            option_adapters = RadioAdapter.objects.filter(adapter=adapter)
            option_fields = dict()
            for oa in option_adapters:
                option_fields[oa.quiz_value] = oa.pdf_button_index

            try:
                value = option_fields[value] - 1
            except KeyError:
                return None

        if adapter.index is not None and value:
            try:
                value = value.split()[adapter.index]
            except:
                value = None

        return value

    def format_value(self, value: Any, field: QuestionType) -> str:
        if field in [QuestionType.text, QuestionType.json]:
            return str(f"  {value}").upper()

        if isinstance(value, int):
            return value

        return str(value).upper()

    def get_adapter_fields(
        self, 
        quiz_result: QuizResult,
        anketa: PDFTemplate
    ) -> dict[str, AdapterField]:
        adapters = QuizPdfFieldAdapter.objects.filter(template=anketa)

        adapter_fields = {}

        for adapter in adapters:
            try:
                question = Question.objects.get(name=adapter.quiz_field)
            except Question.DoesNotExist:
                option = Option.objects.filter(text__startswith=adapter.quiz_field).first()
                question = Question.objects.get(id=option.question_id)

            if question.multiple:
                for i in range(1, 6):
                    value = self.get_value(
                        quiz_result,
                        adapter.quiz_field + str(i),
                        question.type,
                        adapter
                    )
                    if value is None:
                        continue

                    adapter_fields[adapter.pdf_field + str(i)] = AdapterField(
                        value=self.format_value(value, question.type),
                        type=question.type
                    )
            else:
                value = self.get_value(
                    quiz_result,
                    adapter.quiz_field,
                    question.type,
                    adapter
                )
                if value is None:
                    continue

                adapter_fields[adapter.pdf_field] = AdapterField(
                    value=self.format_value(value, question.type),
                    type=question.type
                )

        return adapter_fields

    def __call__(self, quiz_result: QuizResult) -> None:
        try:
            anketa = PDFTemplate.objects.get(questionnaire_id=quiz_result.quiz.questionnaire_id)
        except PDFTemplate.DoesNotExist:
            raise PDFTemplateNotFoundError("pdf template not found")

        pdf_service = PdfService(anketa.template.file)

        adapter_fields = self.get_adapter_fields(quiz_result, anketa)
        #print(adapter_fields)
        pdf_service.update_form(adapter_fields)
        return pdf_service.save_file(output_pdf_path=f"docs/anketa/{quiz_result.quiz.unique_key}.pdf")


def get_create_anketa(
    dao: QuizDAO = QuizDAO()
) -> CreateAnketa:
    return CreateAnketa(dao)
