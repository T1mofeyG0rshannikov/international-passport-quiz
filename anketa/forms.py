from django import forms

from anketa.models import PDFField, QuizPdfFieldAdapter, RadioAdapter
from constructor.models import Option
from application.usecases.get_quiz_fields import GetQuizFields, get_quiz_fields


class QuizPdfFieldAdapterInlineForm(forms.ModelForm):
    get_fields: GetQuizFields = get_quiz_fields()

    quiz_field2 = forms.ChoiceField(label="Поле квиза")
    pdf_field2 = forms.ChoiceField(label="Поле pdf анкеты")

    class Meta:
        model = QuizPdfFieldAdapter
        fields = ["quiz_field2", "pdf_field2", "index"]

    def __init__(self, *args, parent_object, **kwargs):
        super().__init__(*args, **kwargs)

        if not parent_object:
            return
        
        if not parent_object.id:
            return

        quiz_fields = []
        fields, labels = self.get_fields(parent_object.questionnaire_id)

        for f, l in zip(fields, labels):
            quiz_fields.append((f, l))
        pdf_fields = []
        for f in PDFField.objects.filter(template=parent_object).order_by("label"):
            label = f.label
            if len(label) > 100:
                label = label[0:100] + "..."
            pdf_fields.append((f.field, f"{f.field} {label}"))

        self.fields["quiz_field2"].choices = quiz_fields
        self.fields["pdf_field2"].choices = pdf_fields

        if self.instance:
            for quiz_field in quiz_fields:
                if self.instance.quiz_field == quiz_field[0]:
                    self.fields["quiz_field2"].initial = quiz_field
        
        if self.instance:
            for pdf_field in pdf_fields:
                if self.instance.pdf_field == pdf_field[0]:
                    self.fields["pdf_field2"].initial = pdf_field
        
    def save(self, commit=True):
        obj = super().save(commit=commit)
        quiz_field = self.cleaned_data["quiz_field2"]
        pdf_field = self.cleaned_data["pdf_field2"]

        obj.quiz_field = quiz_field
        obj.pdf_field = pdf_field

        obj.save()
        return obj


class RadiodAdapterInlineForm(forms.ModelForm):
    get_fields = get_quiz_fields()

    quiz_value2 = forms.ChoiceField(label="Значение из квиза")

    class Meta:
        model = RadioAdapter
        fields = ["quiz_value2", "pdf_button_index"]

    def __init__(self, *args, parent_object, **kwargs):
        super().__init__(*args, **kwargs)

        if not parent_object:
            return
        
        if not parent_object.id:
            return
        
        quiz_values = list(Option.objects.filter(question__name=parent_object.quiz_field).order_by("text").values_list("text", flat=True))
       
        self.fields["quiz_value2"].choices = [(o, o) for o in quiz_values]

        if self.instance:
            for quiz_value in quiz_values:
                if self.instance.quiz_value == quiz_value:
                    self.fields["quiz_value2"].initial = (quiz_value, quiz_value)

        
    def save(self, commit=True):
        obj = super().save(commit=commit)
        quiz_value = self.cleaned_data["quiz_value2"]

        obj.quiz_value = quiz_value

        obj.save()
        return obj