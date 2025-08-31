from django.contrib import admin
from django.forms import inlineformset_factory
from django.contrib import admin
from adminsortable2.admin import SortableAdminBase, SortableStackedInline
from constructor.models import Option, Page, PageQuestion, Question, QuestionMask, Questionnaire, Settings
from questionnaire.models import Answer
from application.services.page_graph_service import PagesGraphService
from common.query_params import get_q_from_request
from questionnaire.dao import QuizDAO


OptionInlineFormSet = inlineformset_factory(
    Question,
    Option,
    fk_name='question',
    fields=('text',),
    extra=3,
    can_delete=True
)

class OptionInline(admin.StackedInline):
    model = Option
    formset = OptionInlineFormSet
    fk_name='question'


class MaskInline(admin.StackedInline):
    model = QuestionMask
    extra = 0


class QuestionAdmin(admin.ModelAdmin):
    inlines = [OptionInline, MaskInline]


class QAdmin(admin.ModelAdmin):
    list_display = ["name"]


class PageQuestionInline(SortableStackedInline):
    model = PageQuestion
    extra = 0

from django import forms
from django.core.exceptions import ValidationError


class PageForm(forms.ModelForm):
    class Meta:
        model = Page
        fields = "__all__"
    
    page_graph_service = PagesGraphService()
    dao = QuizDAO()

    def __init__(self, *args, request, **kwargs):       
        self.request = request
        super().__init__(*args, **kwargs)


    def clean_next(self):
        q = get_q_from_request(self.request)

        pages = self.dao.get_q_pages(questionnaire_id=q)
        pages_tree = self.page_graph_service.get_pages_tree(pages)

        next_value = self.cleaned_data["next"]
        if next_value is not None:
            pages_tree[self.instance.name] = [next_value.name]

            if self.page_graph_service.has_cycle(pages_tree):
                raise ValidationError("В списке страниц вопросов не может быть циклов!")

        return next_value

class PageAdmin(SortableAdminBase, admin.ModelAdmin):
    form = PageForm
    inlines = [PageQuestionInline]

    def get_form(self, request, obj=None, **kwargs):
        Form = super().get_form(request, obj, **kwargs)
        
        class FormWithRequest(Form):
            def __new__(cls, *args, **kw):
                kw["request"] = request
                print(request, "request")
                return Form(*args, **kw)
            
        return FormWithRequest


admin.site.register(Question, QuestionAdmin)
admin.site.register(Questionnaire, QAdmin)
admin.site.register(Settings)
admin.site.register(Page, PageAdmin)
admin.site.register(Answer)