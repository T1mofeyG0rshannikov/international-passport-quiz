import re
from django.http import HttpRequest, HttpResponse
from django.views import View

from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from entities.user import UserRole
from questionnaire.models import Answer, Quiz, QuizResult


@method_decorator(csrf_exempt, name="dispatch")
class AnswerView(View):
    def post(self, request: HttpRequest):
        data = request.POST
        quiz = data.get("quiz")
        print(quiz)
        quiz = Quiz.objects.get(id=quiz)
        quiz_result, _ = QuizResult.objects.get_or_create(quiz=quiz)
        print(quiz_result.id)
        values = data.get("value").split(";")
        fields = data.get("field").split(";")
        print(fields)
        print(values)
        base_fields = set()

        for field in fields:
            base_field_name = re.sub(r'\d+', '', field)
            if base_field_name:
                base_fields.add(base_field_name)

        for base_field in base_fields:
            # переписать существующие поля
            Answer.objects.filter(quiz_result=quiz_result, field__startswith=base_field).delete()

        for field, value in zip(fields, values):
            try:
                ans = Answer.objects.get(
                    quiz_result=quiz_result,
                    field=field,
                )
                ans.value = value
                ans.save()
            except Answer.DoesNotExist:
                Answer.objects.create(
                    quiz_result=quiz_result,
                    field=field,
                    value=value,
                )

        if not request.user.is_anonymous and request.user.role == UserRole.manager:
            quiz.confirmed = True
        else:
            quiz.confirmed = False

        quiz.save()

        return HttpResponse(status=201)
