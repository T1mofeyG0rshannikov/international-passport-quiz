from django.contrib import admin
from anketa.create_pdf_fields import create_pdf_fields
from anketa.forms import QuizPdfFieldAdapterInlineForm, RadiodAdapterInlineForm
from anketa.models import PDFField, PDFTemplate, QuizPdfFieldAdapter, RadioAdapter
from common.forms import ParentObjectFormSet


class RadioAdapterInline(admin.StackedInline):
    formset = ParentObjectFormSet
    model = RadioAdapter
    form = RadiodAdapterInlineForm
    show_change_link = True
    extra = 0


class QuizPdfFieldAdapterInline(admin.StackedInline):
    model = QuizPdfFieldAdapter
    formset = ParentObjectFormSet
    form = QuizPdfFieldAdapterInlineForm
    extra = 0
    show_change_link = True


class PdfTemplateAdmin(admin.ModelAdmin):
    model = PDFTemplate
    inlines = [QuizPdfFieldAdapterInline]

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if not change:
            create_pdf_fields(obj)


class QuizPdfFieldAdapterAdmin(admin.ModelAdmin):
    model = QuizPdfFieldAdapter
    inlines = [RadioAdapterInline]


admin.site.register(PDFTemplate, PdfTemplateAdmin)
admin.site.register(PDFField)
admin.site.register(QuizPdfFieldAdapter, QuizPdfFieldAdapterAdmin)