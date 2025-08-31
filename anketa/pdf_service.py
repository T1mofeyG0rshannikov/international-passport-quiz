import random
import re
import string
from typing import Any, List
import fitz
from pdfrw import PdfReader, PdfDict, PdfWriter, PdfObject
import pymupdf

from anketa.dto import AdapterField, PDFFieldInterface
from entities.quiz import QuestionType


def generate_random_string(length=5) -> str:
    letters = string.ascii_uppercase
    return ''.join(random.choice(letters) for i in range(length))


class PdfService:
    def __init__(self, file_path: str) -> None:
        self._file = fitz.open(file_path)

    def get_form_field_names(self) -> List[PDFFieldInterface]:
        unique_fields = set()
        fields = []
        for page in self._file:
            for field in page.widgets():
                base_field_name = re.sub(r'\d+', '', field.field_name)
                if base_field_name not in unique_fields:
                    fields.append(
                        PDFFieldInterface(
                            name=base_field_name,
                            label=field.field_label
                        )
                    )

                    unique_fields.add(base_field_name)
        
        return fields

    def _get_form_fields_dict(self) -> dict[str, list[pymupdf.Widget]]:
        pdf_fields = dict()

        doc = self._file
        for page in doc:
            for field in page.widgets():
                pdf_fields[field.field_name] = pdf_fields.get(field.field_name, []) + [field]

        return pdf_fields

    def update_form(self, adapter_fields: dict[str, AdapterField]) -> None:
        pdf_fields_to_update = self.form_fields_to_update(
            adapter_fields
        )

        for page in self._file:
            for field in page.widgets():
                if field.xref in pdf_fields_to_update:
                    field.field_value = pdf_fields_to_update[field.xref]
                    field.update()

    def save_file(self, output_pdf_path: str) -> str:
        doc = self._file
        try:
            doc.save(output_pdf_path)
            doc.close()
        except pymupdf.mupdf.FzErrorSystem:
            output_pdf_path = output_pdf_path.replace(".pdf", f"_{generate_random_string()}.pdf")
            doc.save(output_pdf_path)
            doc.close()

        template_pdf = PdfReader(output_pdf_path)
        
        template_pdf.Root.AcroForm.update(PdfDict(NeedAppearances=PdfObject('true')))
        
        PdfWriter().write(output_pdf_path, template_pdf)

        return output_pdf_path

    def form_fields_to_update(
        self, 
        adapter_fields: dict[str, AdapterField]
    ) -> dict[str, Any]:
        pdf_fields = self._get_form_fields_dict()
        pdf_fields_to_update = dict()

        for field in pdf_fields:
            adapter_field = adapter_fields.get(field)
            if not adapter_field:
                continue

            if adapter_field.type == QuestionType.radio:
                pdf_fields_to_update[
                    pdf_fields[field][adapter_field.value].xref
                ] = "On"
            else:
                pdf_fields_to_update[
                    pdf_fields[field][0].xref
                ] = adapter_field.value

        return pdf_fields_to_update
