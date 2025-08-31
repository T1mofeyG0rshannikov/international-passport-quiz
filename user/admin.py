from django.contrib import admin
from user.models import CustomUser
from django.contrib.auth.models import Group


admin.site.unregister(Group)


from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .forms import CustomUserCreationForm, CustomUserChangeForm
from .models import CustomUser

class CustomUserAdmin(UserAdmin):
    add_form = CustomUserCreationForm
    form = CustomUserChangeForm
    model = CustomUser
    list_display = ['username', 'role']
    fieldsets = (
        (None, {'fields': ('username', 'role', 'password')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'role', 'password1', 'password2')}  # Добавьте 'role' в add_fieldsets
        ),
    )

    def save_model(self, request, obj, form, change):
        if not change:# or form.cleaned_data['password1'] != obj.password:
            obj.set_password(form.cleaned_data['password1'])
        super().save_model(request, obj, form, change)


admin.site.register(CustomUser, CustomUserAdmin)