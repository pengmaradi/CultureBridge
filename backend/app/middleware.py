from django.http import JsonResponse

class BanCheckMiddleware:
    """Check if the user has been banned"""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if (
            request.path.startswith('/api/') and
            hasattr(request, 'user') and
            request.user.is_authenticated
        ):
            try:
                from community.models import UserBan
                if UserBan.objects.filter(user=request.user).exists():
                    return JsonResponse(
                        {"error": "Your account has been suspended."},
                        status=403
                    )
            except Exception:
                pass
        return self.get_response(request)
