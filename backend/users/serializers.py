from email.policy import default

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import UserProfile
from app.content_filter import filter_profile_fields


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    native_language = serializers.ChoiceField(
        required=False,
        allow_blank=True,
        default='',
        choices=UserProfile.LANGUAGE_CHOICES,
    )
    learning_language = serializers.ChoiceField(
        required=False,
        default='',
        allow_blank=True,
        choices=UserProfile.LANGUAGE_CHOICES
    )
    city = serializers.CharField(required=False, allow_blank=True)
    canton = serializers.ChoiceField(choices=UserProfile.CANTON_CHOICES, required=False, allow_blank=True)
    interests = serializers.CharField(required=False, allow_blank=True)
    skills = serializers.CharField(required=False, allow_blank=True)
    needs = serializers.CharField(required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "username", "email", "password", "password2",
            "native_language", "learning_language",
            "city", "canton", "interests", "skills", "needs", "bio",
        ]

    def validate_email(self, value):
        from django.contrib.auth.models import User
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value.lower()

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if data.get("native_language") == data.get("learning_language"):
            raise serializers.ValidationError({
                "learning_language": "Learning language must differ from native language."
            })
        is_clear, field = filter_profile_fields(data)
        if not is_clear:
            raise serializers.ValidationError({
                field: "This field contains inappropriate content."
            })
        return data

    def create(self, validated_data):
        profile_fields = [
            "native_language", "learning_language",
            "city", "canton", "interests", "skills", "needs", "bio"
        ]
        profile_data = {f: validated_data.pop(f, "") for f in profile_fields}
        validated_data.pop("password2")

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )

        UserProfile.objects.update_or_create(
            user=user,
            defaults=profile_data
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = UserProfile
        # fields = [
        #     "id", "username", "email",
        #     "native_language", "learning_language",
        #     "city", "canton", "interests", "skills", "needs",
        #     "bio", "is_active", "created_at",
        # ]
        fields = '__all__'
        extra_kwargs = {
            'native_language': {'required': False, 'allow_blank': True},
        }
        read_only_fields = ["id", "created_at"]
