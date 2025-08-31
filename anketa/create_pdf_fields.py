from anketa.models import PDFField, PDFTemplate
from anketa.pdf_service import PdfService


def create_pdf_fields(pdf_template: PDFTemplate):
    pdf_service = PdfService(
        file_path=pdf_template.template
    )

    fields = pdf_service.get_form_field_names()

    for field in fields:
        PDFField.objects.create(
            template=pdf_template,
            field=field.name,
            label=field.label
        )
