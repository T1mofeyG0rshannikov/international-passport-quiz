from django.urls import path

from user import views


urlpatterns = [
    path('login/', views.custom_login_view, name='login'),
]
