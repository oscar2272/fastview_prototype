from django.urls import path

from . import views

urlpatterns = [
    path("", views.SessionDetailView.as_view()),
    path("login/", views.SessionCreateView.as_view()),
    path("logout/", views.SessionDeleteView.as_view()),
]
