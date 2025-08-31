from django.db import models
from constructor.models import Questionnaire
from django.db import models
import shortuuid
from django.utils.crypto import get_random_string


class Quiz(models.Model):
    questionnaire = models.ForeignKey(Questionnaire, on_delete=models.CASCADE, verbose_name="опросник", related_name="quizes")
    unique_key = models.CharField(
        max_length=15,
        unique=True,
        editable=False,
        db_index=True
    )
    confirmed = models.BooleanField(default=False, verbose_name="Подтверждён")

    class Meta:
        verbose_name = "Опрос"
        verbose_name_plural = "Опросы"

    def save(self, *args, **kwargs):
        if not self.unique_key:
            self.unique_key = self.generate_unique_code()
        super().save(*args, **kwargs)


    def generate_unique_code(self):
        alphabet = list('abcdefghijklmnopqrstuvwxyz')
        digits = list('0123456789')

        while True:
            # Используем shortuuid для генерации части кода с буквами
            letter_part = shortuuid.ShortUUID(alphabet=alphabet).random(length=9)
            digit_part = ''.join(get_random_string(6, allowed_chars=digits))
            code = f'{letter_part}{digit_part}'

            if not Quiz.objects.filter(unique_key=code).exists():
                return code


class QuizResult(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="results")

    class Meta:
        verbose_name = "Результат Опроса"
        verbose_name_plural = "Результаты Опросов"


class Answer(models.Model):
    quiz_result = models.ForeignKey(QuizResult, on_delete=models.CASCADE)
    field = models.CharField(max_length=30)
    value = models.CharField(max_length=30)

    def __str__(self) -> str:
        return f"{self.quiz_result} - {self.field}: {self.value}"
