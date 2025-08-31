from django.shortcuts import get_object_or_404
from django.views.generic import TemplateView

from questionnaire.models import Quiz
from application.builders.instruction_builder import InstructionBuilder, get_instruction_builder


class InstructionView(TemplateView):
    template_name = 'instruction/instruction.html'

    instruction_builder: InstructionBuilder = get_instruction_builder()

    def get_context_data(self, quiz_unoque_key: str):
        context = super().get_context_data()
        quiz = get_object_or_404(Quiz, unique_key=quiz_unoque_key)
        quiz_result = quiz.results.first()

        pages = self.instruction_builder(quiz_result.id)
        context["pages"] = pages
        context["pages_count"] = len(pages)
        first_page = sorted(pages, key = lambda p: -p.max_steps)[0]
        context["first_page"] = first_page

        user = self.request.user

        context["user"] = user
        
        return context
