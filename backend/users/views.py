from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.contrib.auth.models import User

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .serializers import RegisterSerializer, UserProfileSerializer
from .tasks import compute_user_embedding
from app.content_filter import filter_profile_fields
from django.conf import settings
from django.template.loader import render_to_string

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            print(f"DEBUG: user created: {user.username}")
            print(f"DEBUG: profile exists: {hasattr(user, 'profile')}")
            try:
                print(f"DEBUG: profile id: {user.profile.id}")
            except Exception as e:
                print(f"DEBUG: profile error: {e}")

            # 异步生成 embedding
            compute_user_embedding.delay(user.profile.id)
            # 返回 JWT token
            refresh = RefreshToken.for_user(user)
            return Response({
                "message": f"Registration successful. uid: {user.profile.id}",
                "username": user.username,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # username = request.data.get("username", "")
        identifier = request.data.get("username", "").strip()
        password = request.data.get("password", "")
        user = authenticate(username=identifier, password=password)

        if not user:
            from django.contrib.auth.models import User
            try:
                u = User.objects.get(email__iexact=identifier)
                user = authenticate(username=u.username, password=password)
            except User.DoesNotExist:
                pass
            except User.MultipleObjectsReturned:
                # 多个用户同一邮箱，取第一个激活的
                u = User.objects.filter(email__iexact=identifier, is_active=True).first()
                user = authenticate(username=u.username, password=password) if u else None

        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "username": user.username,
            })
        return Response(
            {"error": "Invalid credentials."},
            status=status.HTTP_401_UNAUTHORIZED
        )


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        is_clean, field = filter_profile_fields(request.data)
        if not is_clean:
            return Response(
                {field: "This field contains inappropriate content."},
                status=status.HTTP_400_BAD_REQUEST
            )

    def get(self, request):
        serializer = UserProfileSerializer(request.user.profile)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user.profile, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            # 更新 embedding
            compute_user_embedding.delay(request.user.profile.id)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip()

        if not email:
            return Response({"error": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "Email not found."}, status=status.HTTP_400_BAD_REQUEST)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        reset_url = f"{settings.PROJECT_URL}/reset-password/{uid}/{token}"

        context = {
            "reset_url": reset_url,
            "project_name": settings.PROJECT_DOMAIN,
        }

        html_message = render_to_string("emails/password_reset.html", context)
        plain_message = render_to_string("emails/password_reset.txt", context)

        send_mail(
            subject=f"[{settings.PROJECT_DOMAIN}] Reset your password",
            # message=f"Click to reset your password: {reset_url}",
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            html_message=html_message,
#             html_message=f"""
# <!DOCTYPE html>
# <html>
# <head><meta charset="utf-8"></head>
# <body style="font-family:-apple-system,sans-serif;background:#f5f5f5;padding:20px;">
#   <div style="background:white;border-radius:16px;padding:32px;max-width:480px;margin:0 auto;">
#     <div style="color:#2563eb;font-size:20px;font-weight:600;margin-bottom:24px;">KulturBrücke</div>
#     <h2 style="color:#111;margin:0 0 8px;">Reset your password</h2>
#     <p style="color:#6b7280;margin-bottom:24px;">
#       Click the button below to reset your password. This link expires in 24 hours.
#     </p>
#     <a href="{reset_url}"
#        style="display:inline-block;background:#2563eb;color:white;text-decoration:none;
#               padding:12px 24px;border-radius:10px;font-size:14px;font-weight:500;">
#       Reset password →
#     </a>
#     <p style="color:#9ca3af;font-size:12px;margin-top:24px;">
#       If you didn't request this, you can safely ignore this email.
#     </p>
#   </div>
# </body>
# </html>
#             """,
            fail_silently=False,
        )

        return Response({"message": "If this email exists, a reset link has been sent."})


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        uid = request.data.get("uid", "")
        token = request.data.get("token", "")
        password = request.data.get("password", "")
        password2 = request.data.get("password2", "")

        if not all([uid, token, password, password2]):
            return Response({"error": "All fields required"}, status=400)

        if password != password2:
            return Response({"error": "Passwords do not match"}, status=400)

        if len(password) < 8:
            return Response({"error": "Password must be at least 8 characters"}, status=400)

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id)
        except (User.DoesNotExist, ValueError, TypeError):
            return Response({"error": "Invalid reset link"}, status=400)

        if not default_token_generator.check_token(user, token):
            return Response({"error": "Reset link is invalid or has expired"}, status=400)

        user.set_password(password)
        user.save()

        return Response({"message": "Password reset successful. You can now log in."})
