from rest_framework import serializers
from .models import UserPair


class UserPairSerializer(serializers.ModelSerializer):
    user_a = serializers.CharField(source="user_a.username", read_only=True)
    user_b = serializers.CharField(source="user_b.username", read_only=True)

    class Meta:
        model = UserPair
        fields = ["id", "user_a", "user_b", "status", "level", "score", "created_at"]
        read_only_fields = ["id", "created_at"]


class MatchCandidateSerializer(serializers.Serializer):
    username = serializers.CharField()
    city = serializers.CharField()
    native_language = serializers.CharField()
    learning_language = serializers.CharField()
    interests = serializers.CharField()
    similarity = serializers.FloatField()
