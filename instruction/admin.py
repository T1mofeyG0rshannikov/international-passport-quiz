from django.contrib import admin

from instruction.models import Instruction, InstructionField, StaticField
from adminsortable2.admin import SortableAdminBase, SortableStackedInline


class InstructionFieldInline(SortableStackedInline):
    model = InstructionField
    extra = 0


class InstructionStaticFieldInline(admin.StackedInline):
    model = StaticField
    extra = 0


class InstructionAdmin(SortableAdminBase, admin.ModelAdmin):
    inlines = [InstructionStaticFieldInline, InstructionFieldInline]


admin.site.register(Instruction, InstructionAdmin)