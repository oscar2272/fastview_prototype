from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import generics, status
from rest_framework.authentication import SessionAuthentication
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response


class SessionViewMixin:
    authentication_classes = [SessionAuthentication]
    renderer_classes = [JSONRenderer]


@method_decorator(ensure_csrf_cookie, name="dispatch")
class SessionDetailView(SessionViewMixin, generics.GenericAPIView):
    http_method_names = ["get"]

    def get(self, request):
        return Response({"authenticated": request.user.is_authenticated})


@method_decorator(csrf_protect, name="dispatch")
class SessionCreateView(SessionViewMixin, generics.GenericAPIView):
    http_method_names = ["post"]

    def post(self, request):
        user = authenticate(
            request, username=settings.DEMO_USERNAME, password=settings.DEMO_PASSWORD
        )
        if user is None:
            return Response(
                {"error": "데모 계정을 불러올 수 없어요."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        login(request, user)
        return Response({"authenticated": True})


@method_decorator(csrf_protect, name="dispatch")
class SessionDeleteView(SessionViewMixin, generics.GenericAPIView):
    http_method_names = ["post"]

    def post(self, request):
        logout(request)
        return Response({"authenticated": False})
