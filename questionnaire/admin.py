from typing import List
from django.contrib import admin

from common.query_params import get_q_from_request
from constructor.models import Page, Questionnaire
from django.contrib import admin
from django.contrib import admin
from django.utils.html import format_html
from questionnaire.dto import AnswerDTO
from questionnaire.models import Quiz, QuizResult
from application.usecases.get_answers.get_quiz_answers import get_quiz_answers


class QuizResultAdmin(admin.ModelAdmin):
    change_list_template = "constructor/admin/changelist_view.html"
    default_list_display = []
    search_fields = ["quiz__unique_key"]

    @staticmethod
    def format_field(value):
        if value == "true":
            return 'Да'
        elif value == "false":
            return ' '
        return value
    
    get_answers = get_quiz_answers()

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        questionnaire = get_q_from_request(request)
        qs = qs.filter(quiz__questionnaire_id=questionnaire)
        return qs
    
    def calculate_question_width(self, fields: List[AnswerDTO]) -> int:
        PIXELS_PER_SYMBOL = 7
        COLUMNS_MARGIN_PIXELS = 20

        min_width = 0
        for field in fields:
            print(field)
            if isinstance(field.value, list):
                min_width = len(field.title)
                for value in field.value:
                    min_width = max(min_width, len(value))
            else:
                min_width = max(min_width, len(field.value) + len(field.title))

        return int(min_width * PIXELS_PER_SYMBOL + COLUMNS_MARGIN_PIXELS)

    def form_html_from_field(self, fields: List[AnswerDTO]):
        min_width = self.calculate_question_width(fields)

        strings = ""

        for field in fields:
            if isinstance(field.value, str):
                strings += f"{field.title} - {field.value}<br>"
            else:
                strings += f"{field.title}<br>"

                for value in field.value:
                    strings += f"{value}<br>"


        return format_html(
            f'''<p style="min-width: {min_width}px;">{strings}</p>'''
        )

    def get_list_display(self, request):
        q_id = get_q_from_request(request)

        list_display = self.default_list_display[:]

        pages = Page.objects.filter(questionnaire=q_id)
        for page in pages:
            func = staticmethod(lambda obj, page_obj=page: self.form_html_from_field(
                    self.get_answers(
                        page_id=page_obj.id, quiz_result_id=obj.id
                    )
                )
            )

            setattr(self.__class__, page.name, func)
            getattr(self.__class__, page.name).short_description = page.title

            list_display.append(page.name)

        return list_display
    
    def changelist_view(self, request, extra_context=None):
        response = super().changelist_view(request, extra_context)
        if hasattr(response, "context_data"):
            extra_context = {
                'questionnaires': Questionnaire.objects.all(),
                'q': get_q_from_request(request)
            }

            response.context_data.update(extra_context)
        return response


class QAdmin(admin.ModelAdmin):
    list_display = ["unique_key", "questionnaire", "confirmed"]
    search_fields = ["unique_key"]


admin.site.register(QuizResult, QuizResultAdmin)
admin.site.register(Quiz, QAdmin)