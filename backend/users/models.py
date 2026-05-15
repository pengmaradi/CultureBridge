from email.policy import default

from django.db import models
from django.contrib.auth.models import User
from pgvector.django import VectorField


class UserProfile(models.Model):
    LANGUAGE_CHOICES = [
        ("de", "Deutsch"),
        ("fr", "Français"),
        ("it", "Italiano"),
        ("en", "English"),
        ("zh", "中文"),
        ("es", "Español"),
        ("pt", "Português"),
        ("ar", "العربية"),
        ("other", "Other"),
    ]

    CANTON_CHOICES = [
        ("ZH", "Zürich"), ("BE", "Bern"), ("LU", "Luzern"),
        ("UR", "Uri"), ("SZ", "Schwyz"), ("OW", "Obwalden"),
        ("NW", "Nidwalden"), ("GL", "Glarus"), ("ZG", "Zug"),
        ("FR", "Fribourg"), ("SO", "Solothurn"), ("BS", "Basel-Stadt"),
        ("BL", "Basel-Landschaft"), ("SH", "Schaffhausen"), ("AR", "Appenzell Ausserrhoden"),
        ("AI", "Appenzell Innerrhoden"), ("SG", "St. Gallen"), ("GR", "Graubünden"),
        ("AG", "Aargau"), ("TG", "Thurgau"), ("TI", "Ticino"),
        ("VD", "Vaud"), ("VS", "Valais"), ("NE", "Neuchâtel"),
        ("GE", "Genève"), ("JU", "Jura"),
    ]

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="profile"
    )

    # Basic Information
    bio = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    canton = models.CharField(max_length=2, choices=CANTON_CHOICES, blank=True)

    # language
    native_language = models.CharField(max_length=10, choices=LANGUAGE_CHOICES, default="de")
    learning_language = models.CharField(max_length=10, choices=LANGUAGE_CHOICES, blank=True, default="")

    # Interest keywords (stored separated by commas)
    interests = models.TextField(blank=True, help_text="Comma-separared, such as：cooking,hiking,music")
    skills = models.TextField(blank=True, help_text="Skills I can provide")
    needs = models.TextField(blank=True, help_text="What I hope to lern")

    # AI embedding（nomic-embed-text output 768 dimensions）
    embedding = VectorField(dimensions=768, null=True, blank=True)

    # state
    is_active = models.BooleanField(default=True)
    is_matched = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "User Profile"
        app_label = "users"

    def __str__(self):
        return f"{self.user.username} ({self.native_language} → {self.learning_language})"

    def interests_list(self):
        return [i.strip() for i in self.interests.split(",") if i.strip()]

    def embedding_text(self):
        """The user information is pieced together into a text string to generate the embedding."""
        parts = []
        if self.interests:
            parts.append(f"Interests: {self.interests}.")
        if self.skills:
            # Repeat the weighting twice
            parts.append(f"Skills I offer: {self.skills}. I can teach: {self.skills}.")
        if self.needs:
            # Repeat the weighting twice
            parts.append(f"I want to learn: {self.needs}. My needs: {self.needs}.")
        if self.native_language:
            parts.append(f"Native language: {self.native_language}.")
        if self.learning_language:
            parts.append(f"Learning: {self.learning_language}.")
        if self.city:
            parts.append(f"City: {self.city}.")
        if self.bio:
            parts.append(f"About me: {self.bio}.")
        return " ".join(parts)
