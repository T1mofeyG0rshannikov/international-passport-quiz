from django.db import models

from constructor.models import Questionnaire


class PDFTemplate(models.Model):
    questionnaire = models.ForeignKey(Questionnaire, on_delete=models.CASCADE, verbose_name="Опросник")
    template = models.FileField(upload_to="pdf/templates/")

    class Meta:
        verbose_name = "PDF анкета"
        verbose_name_plural = "PDF анкеты"

    def __str__(self) -> str:
        return str(self.template.name).split("/")[-1]


class PDFField(models.Model):
    template = models.ForeignKey(PDFTemplate, on_delete=models.CASCADE)
    field = models.CharField(max_length=50, verbose_name="Поле")
    label = models.CharField(max_length=50, verbose_name="Название")

    class Meta:
        verbose_name = "поле PDF анкеты"
        verbose_name_plural = "поля PDF анкеты"

    def __str__(self) -> str:
        return f"{self.template}: {self.field}"


class QuizPdfFieldAdapter(models.Model):
    template = models.ForeignKey(PDFTemplate, on_delete=models.CASCADE)

    quiz_field = models.CharField(max_length=50, verbose_name="Поле квиза")
    pdf_field = models.CharField(max_length=50, verbose_name="Поле pdf анкеты")

    index = models.SmallIntegerField(verbose_name="Индекс слова в поле квиза (отсчёт с нуля, разделитель - ' ')", null=True, blank=True)

    def __str__(self) -> str:
        return f"{self.quiz_field} - {self.pdf_field}"


class RadioAdapter(models.Model):
    adapter = models.ForeignKey(QuizPdfFieldAdapter, on_delete=models.CASCADE)
    
    quiz_value = models.CharField(max_length=30, verbose_name="Значение из квиза")
    pdf_button_index = models.SmallIntegerField(verbose_name="Кнопка по счёту в pdf анкете (от 1, слева направо, сверху вних)")
