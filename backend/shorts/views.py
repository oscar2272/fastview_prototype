from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import generics, status
from rest_framework.authentication import SessionAuthentication
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import ShortsCandidate, ShortsProject
from .serializers import CandidateSerializer, ProjectSerializer, ProjectSummarySerializer


DEMO_TITLE = "좋은 디자인은 어디에서 시작할까?"

CANDIDATE_SETS = (
    (
        ("좋은 디자인의 시작은 색상이 아니다", 0, 21700),
        ("문제점을 빨리 드러내는 법", 24900, 42100),
        ("피드백을 제대로 받는 방법", 51900, 69100),
    ),
    (
        ("화면에서 무엇을 먼저 보여줄까?", 6800, 23000),
        ("현실적인 데이터 한 건으로 시작하기", 23550, 47000),
        ("사용자가 첫 행동을 고르는 순간", 48200, 71800),
    ),
)


@transaction.atomic
def create_demo_project(owner):
    # Concurrent creations for the same account must take turns choosing A or B.
    get_user_model().objects.select_for_update().get(pk=owner.pk)
    projects = ShortsProject.objects.filter(owner=owner)
    candidates = CANDIDATE_SETS[projects.count() % len(CANDIDATE_SETS)]
    project = projects.create(owner=owner, title=DEMO_TITLE)
    ShortsCandidate.objects.bulk_create([
        ShortsCandidate(project=project, title=title, start_ms=start, end_ms=end)
        for title, start, end in candidates
    ])
    return project


class OwnedProjectMixin:
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ShortsProject.objects.filter(owner=self.request.user).order_by("-id")


class ProjectListCreateView(OwnedProjectMixin, generics.ListCreateAPIView):
    serializer_class = ProjectSummarySerializer

    def create(self, request, *args, **kwargs):
        project = create_demo_project(request.user)
        return Response(
            self.get_serializer(project).data,
            status=status.HTTP_201_CREATED,
        )


class ProjectDetailView(OwnedProjectMixin, generics.RetrieveAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        return super().get_queryset().prefetch_related("candidates")


class OwnedCandidateMixin:
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]
    serializer_class = CandidateSerializer
    lookup_url_kwarg = "candidate_id"

    def get_queryset(self):
        return ShortsCandidate.objects.filter(
            project_id=self.kwargs["project_id"], project__owner=self.request.user
        )


class CandidateUpdateView(OwnedCandidateMixin, generics.UpdateAPIView):
    http_method_names = ["patch", "options"]


class CandidateCompletionUpdateView(OwnedCandidateMixin, generics.GenericAPIView):
    def post(self, request, *args, **kwargs):
        candidate = self.get_object()
        if not candidate.is_completed:
            candidate.is_completed = True
            candidate.save(update_fields=["is_completed"])
        return Response(self.get_serializer(candidate).data)
