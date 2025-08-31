from django.urls import path

from anketa.views import GenerateAnketaView


urlpatterns = [
    path('get-anketa/<str:quiz_unique_key>', GenerateAnketaView.as_view()),
]
