from django.urls import path

from . import views

urlpatterns = [
    path("projects/", views.ProjectListCreateView.as_view()),
    path("projects/<int:pk>/", views.ProjectDetailView.as_view()),
    path(
        "projects/<int:project_id>/candidates/<int:candidate_id>/",
        views.CandidateUpdateView.as_view(),
    ),
    path(
        "projects/<int:project_id>/candidates/<int:candidate_id>/complete/",
        views.CandidateCompletionUpdateView.as_view(),
    ),
]
