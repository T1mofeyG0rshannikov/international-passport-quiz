from django.http import Http404
from django.shortcuts import get_object_or_404
from django.views.generic import TemplateView

from constructor.models import Questionnaire, Settings
from questionnaire.models import Answer, Quiz
from application.builders.quiz_builder import QuizBuilder, get_quiz_builder


class QuizView(TemplateView):
    template_name = 'constructor/quiz.html'

    quiz_builder: QuizBuilder = get_quiz_builder()

    def get_context_data(self, agency, crm, quiz_key):
        context = super().get_context_data()
        q = Questionnaire.objects.first()
        pages = self.quiz_builder.get_pages(q.id)

        settings = Settings.objects.first()
        if agency != settings.agency:
            raise Http404('agency not found')
        
        if crm != settings.crm:
            raise Http404('agency not found')
        
        quiz = get_object_or_404(Quiz, unique_key=quiz_key)
        results = quiz.results.first()
        answers = dict()
        for ans in Answer.objects.filter(quiz_result=results):
            answers[ans.field] = ans.value

        context["answers"] = answers
        context["quiz"] = quiz
        context["q"] = q
        context["pages"] = pages
        context["pages_count"] = len(pages)
        first_page = sorted(pages, key = lambda p: -p.max_steps)[0]
        context["first_page"] = first_page

        user = self.request.user

        context["user"] = user
        print(pages)
        return context
