from django.db import models
from ckeditor.fields import RichTextField

from common.admin import Sortable
from common.choices import orm_choices_from_enum
from entities.quiz import QuestionTypeVisisble


class Questionnaire(models.Model):
    name = models.CharField(max_length=70, verbose_name="уникальное имя", unique=True)

    class Meta:
        verbose_name = "опросник"
        verbose_name_plural = "опросники"

    def __str__(self) -> str:
        return self.name


class Page(models.Model):
    questionnaire = models.ForeignKey(Questionnaire, on_delete=models.CASCADE, verbose_name="опросник")
    name = models.CharField(max_length=20, unique=True, verbose_name="Уникально имя", null=True)
    title = models.CharField(max_length=200, verbose_name="Заголовок страницы")
    next = models.ForeignKey("self", on_delete=models.SET_NULL, null=True, blank=True, verbose_name="следующая страница", related_name="prev")
    columns_count = models.SmallIntegerField(default=1, verbose_name="Количество колонок")
    instructions = RichTextField(verbose_name="Инструкции к заполнению", null=True, blank=True)

    class Meta:
        verbose_name = "Страница"
        verbose_name_plural = "Страницы"

    def __str__(self) -> str:
        return f"{self.questionnaire}: {self.title}"


class Question(models.Model):
    name = models.CharField(max_length=50, verbose_name="имя")
    title = models.CharField(max_length=150, verbose_name="заголовок")

    type = models.CharField(max_length=10, choices=orm_choices_from_enum(QuestionTypeVisisble), verbose_name="Тип вопроса")
    max_options_count = models.SmallIntegerField(null=True, blank=True, default=3, verbose_name="максимальное кол-во ответов")
    options_direction = models.CharField(null=True, blank=True, verbose_name="Расположение опций", choices=[
        ("row", "в строчку"),
        ("column", "в столбик")
    ], max_length=6)
    title_direction = models.CharField(null=True, blank=True, verbose_name="Расположение опций относительно текста", choices=[
        ("row", "в строчку"),
        ("column", "в столбик")
    ], max_length=6)

    required = models.BooleanField(default=False, verbose_name="Обязательно к заполнению")
    multiple = models.BooleanField(default=False, verbose_name="Многократно вводимый вопрос")

    def __str__(self) -> str:
        return self.name + " - " + self.title
    
    class Meta:
        verbose_name = "Вопрос"
        verbose_name_plural = "Вопросы"
        ordering = ['title']


class QuestionMask(models.Model):
    question = models.OneToOneField(Question, on_delete=models.CASCADE, related_name="mask")
    mask = models.CharField(max_length=300, verbose_name="Маска")


class PageQuestion(Sortable):
    page = models.ForeignKey(Page, on_delete=models.CASCADE)
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="page_questions")


class Option(models.Model):
    text = models.CharField(max_length=100, verbose_name="текст")
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="options")
    verbose_name = models.CharField(max_length=200, null=True, verbose_name="название поля", blank=True)
    width = models.SmallIntegerField(verbose_name="ширина поля для json в процентах", null=True, blank=True)


class Settings(models.Model):
    domain = models.CharField(max_length=30, verbose_name="домен")
    agency = models.CharField(max_length=30, verbose_name="название агенства")
    crm = models.CharField(max_length=30, verbose_name="цифры для интеграции с crm")

    class Meta:
        verbose_name = "Настройки"
        verbose_name_plural = "Настройки"

    def __str__(self):
        return "Настройки"