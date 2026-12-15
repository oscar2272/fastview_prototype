from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path

urlpatterns = [
    path("api/session/", include("users.urls")),
    path("api/", include("shorts.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
