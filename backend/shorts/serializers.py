from django.conf import settings
from rest_framework import serializers

from .models import ShortsCandidate, ShortsProject


class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShortsCandidate
        fields = ["id", "title", "start_ms", "end_ms", "is_completed"]
        read_only_fields = ["start_ms", "end_ms", "is_completed"]


class ProjectSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = ShortsProject
        fields = ["id", "title"]


class ProjectSerializer(ProjectSummarySerializer):
    source_video_url = serializers.SerializerMethodField()
    candidates = CandidateSerializer(many=True)

    class Meta(ProjectSummarySerializer.Meta):
        fields = [*ProjectSummarySerializer.Meta.fields, "source_video_url", "candidates"]

    def get_source_video_url(self, project):
        return settings.MEDIA_URL + "demo/design-podcast-clean.mp4"
