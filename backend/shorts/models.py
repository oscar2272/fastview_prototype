from django.conf import settings
from django.db import models


class ShortsProject(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    title = models.CharField(max_length=120)

    class Meta:
        db_table = "shorts_projects"


class ShortsCandidate(models.Model):
    project = models.ForeignKey(
        ShortsProject, on_delete=models.CASCADE, related_name="candidates"
    )
    title = models.CharField(max_length=120)
    start_ms = models.PositiveIntegerField()
    end_ms = models.PositiveIntegerField()
    is_completed = models.BooleanField(default=False)

    class Meta:
        db_table = "shorts_candidates"
        ordering = ["id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(start_ms__lt=models.F("end_ms")),
                name="shorts_candidate_start_before_end",
            ),
        ]
