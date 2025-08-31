from django.http import FileResponse, HttpRequest
from django.shortcuts import get_object_or_404
from django.views import View

from questionnaire.models import Quiz
import os

from application.usecases.create_anketa import CreateAnketa, get_create_anketa


class GenerateAnketaView(View):
    interactor: CreateAnketa = get_create_anketa()

    def get(self, request: HttpRequest, quiz_unique_key: str) -> FileResponse:
        quiz = get_object_or_404(Quiz, unique_key=quiz_unique_key)

        file_path = self.interactor(quiz.results.first())

        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        response = FileResponse(open(file_path, 'rb'), content_type='application/pdf')

        response['Content-Disposition'] = f'attachment; filename="{file_path.split("/")[-1]}"'

        return response
