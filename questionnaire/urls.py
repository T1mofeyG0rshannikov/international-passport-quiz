from django.urls import path

from questionnaire.views.templates import QuizView
from questionnaire.views.api import AnswerView


urlpatterns = [
    path('anketa/<str:agency>/<str:crm>/<str:quiz_key>', QuizView.as_view()),
    path('answer', AnswerView.as_view())
]
