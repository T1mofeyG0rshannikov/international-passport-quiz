from django.urls import path

from instruction.views import InstructionView


urlpatterns = [
    path('instruction/<str:quiz_unoque_key>', InstructionView.as_view()),
]
