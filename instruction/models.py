from django.db import models
from ckeditor.fields import RichTextField

from common.choices import orm_choices_from_enum
from constructor.models import Question, Questionnaire, Sortable
from entities.quiz import QuestionTypeVisisble


class Instruction(models.Model):
    questionnaire = models.ForeignKey(Questionnaire, on_delete=models.CASCADE, verbose_name="Опросник")
    name = models.CharField(max_length=50, unique=True, verbose_name="Уникальное имя")
    title = models.CharField(max_length=100, verbose_name="Заголовок")
    description = RichTextField(verbose_name="Описание", null=True, blank=True)
    image = models.ImageField(verbose_name="Фото", null=True, blank=True)

    next = models.ForeignKey("self", on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        verbose_name = "Страница инструкции"
        verbose_name_plural = "Страницы инструкции"

    def __str__(self) -> str:
        return self.title


class StaticField(models.Model):
    instruction = models.ForeignKey(Instruction, on_delete=models.CASCADE, related_name="static_fields")

    title = models.CharField(max_length=100, verbose_name="Заголовок", null=True, blank=True)
    type = models.CharField(max_length=20, choices=orm_choices_from_enum(QuestionTypeVisisble), verbose_name="Тип")
    value = models.CharField(max_length=100, verbose_name="Значение")


class InstructionField(Sortable):
    instruction = models.ForeignKey(Instruction, on_delete=models.CASCADE, related_name="fields")
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
