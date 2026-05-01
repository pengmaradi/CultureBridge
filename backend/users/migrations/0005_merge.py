# users/migrations/0005_merge.py
from django.db import migrations

class Migration(migrations.Migration):

    dependencies = [
        ("users", "0001_pgvector_extension"),
        ("users", "0004_alter_userprofile_learning_language"),
    ]

    operations = []
