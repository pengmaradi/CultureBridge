"""

"""
from email.policy import default
from pathlib import Path
from pathlib import Path
import os
from decouple import config
from django.conf import settings
import socket
import dj_database_url
from datetime import timedelta
from celery.schedules import crontab
import sys


# Email
EMAIL_BACKEND = config("EMAIL_BACKEND", default="django.core.mail.backends.smtp.EmailBackend")
EMAIL_HOST = config("EMAIL_HOST", default="localhost")
EMAIL_PORT = config("EMAIL_PORT", default=1025, cast=int)
EMAIL_USE_TLS = config("EMAIL_USE_TLS", default=False, cast=bool)

EMAIL_HOST_USER = config("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = config("DEFAULT_FROM_EMAIL", default="KulturBrücke <noreply@cultural-bridge.io>")

SECRET_KEY = config("SECRET_KEY", default="django-insecure-1a1z83gh^qjw*d=5_fetet%n-knjlqu9&7#hj61=v@lmr@2#=u")

PROJECT_URL = config("PROJECT_URL", default="https://cultural-bridge.io")
PROJECT_BACKEND_URL = config("PROJECT_BACKEND_URL", default="https://cultural-bridge.ch")
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
PROJECT_DOMAIN = config("PROJECT_DOMAIN", default="localhost")

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=2),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

# REST Framework

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        'rest_framework.authentication.SessionAuthentication',
        'rest_framework.authentication.TokenAuthentication',
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
        "rest_framework.permissions.DjangoModelPermissionsOrAnonReadOnly",
    ),
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
        "rest_framework.permissions.IsAuthenticated",
    ),
}

# Build paths inside the project like this: BASE_DIR / 'subdir'.
PROJECT_DIR = Path(__file__).resolve().parent.parent
BASE_DIR = PROJECT_DIR.parent
DEBUG = config('DJANGO_DEBUG', default=False, cast=bool)

XML_URL = config('XML_URL', default=None)
OLLAMA_GENERATE_URL = config('OLLAMA_GENERATE_URL', default='http://localhost:11434/api/generate')

# Application definition

INSTALLED_APPS = [
    "modelcluster",
    "ai",
    "home",
    "search",
    "users",
    "matching",
    "tasks",
    "feedback",
    "community",
    "wagtail.contrib.forms",
    "wagtail.contrib.redirects",
    "wagtail.embeds",
    "wagtail.sites",
    "wagtail.users",
    "wagtail.snippets",
    "wagtail.documents",
    "wagtail.images",
    "wagtail.search",
    "wagtail.admin",
    "wagtail",
    "taggit",
    "django_filters",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "debug_toolbar",
    "wagtail.api.v2",
    "rest_framework",  # Wagtail API 基于 Django Rest Framework
    "django.contrib.postgres",  # 用于 PostgreSQL 特定功能，如 JSONField 和全文搜索
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "debug_toolbar.middleware.DebugToolbarMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "app.middleware.BanCheckMiddleware", # 加在认证之后
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "wagtail.contrib.redirects.middleware.RedirectMiddleware",
]

# If you're using cookies for authentication
CSRF_COOKIE_SAMESITE = 'Lax'  # or 'None' if using cross-site requests
CSRF_COOKIE_HTTPONLY = False  # False allows JavaScript to read the cookie
CSRF_COOKIE_SECURE = False  # Set to True in production with HTTPS
CSRF_COOKIE_NAME = "csrftoken"

SESSION_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SECURE = False  # Set to True in production with HTTPS

ROOT_URLCONF = "app.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [
            PROJECT_DIR / "templates",
        ],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "app.wsgi.application"

# Database
DATABASES = {
    'default': dj_database_url.config(
        default='postgresql://db:db@db:5432/db',
        conn_max_age=600
    ),
}


# Password validation

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]


# Internationalization

LANGUAGE_CODE = "en-us"

# TIME_ZONE = "UTC"
TIME_ZONE = "Europe/Zurich"

USE_I18N = True

USE_TZ = True

LANGUAGES = [
    ("en", "English"),
    ("de", "Deutsch"),
    ("fr", "Français"),
    ("it", "Italiano"),
    ("zh-hans", "中文"),
]

LOCALE_PATHS = [
    BASE_DIR / "locale",
]

# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/6.0/howto/static-files/

STATICFILES_FINDERS = [
    "django.contrib.staticfiles.finders.FileSystemFinder",
    "django.contrib.staticfiles.finders.AppDirectoriesFinder",
]

STATICFILES_DIRS = [
    PROJECT_DIR / "static",
]

STATIC_ROOT = BASE_DIR / "static"
STATIC_URL = "/static/"

MEDIA_ROOT = BASE_DIR / "media"
MEDIA_URL = "/media/"

hostname, _, ips = socket.gethostbyname_ex(socket.gethostname())

INTERNAL_IPS = [
    ip.rsplit(".", 1)[0] + ".1" for ip in ips
]

DEBUG_TOOLBAR_CONFIG = {
    'IS_RUNNING_TESTS': False,
    'SHOW_TOOLBAR_CALLBACK': lambda request: DEBUG and 'test' not in sys.argv,  # ⭐
}

# Default storage settings
# See https://docs.djangoproject.com/en/6.0/ref/settings/#std-setting-STORAGES
STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

# Django sets a maximum of 1000 fields per form by default, but particularly complex page models
# can exceed this limit within Wagtail's page editor.
DATA_UPLOAD_MAX_NUMBER_FIELDS = 10_000


# Wagtail settings

WAGTAIL_SITE_NAME = "app"

# Search
WAGTAILSEARCH_BACKENDS = {
    "default": {
        "BACKEND": "wagtail.search.backends.database",
    }
}

# Redis — Celery broker
REDIS_URL = config("REDIS_URL", default="redis://redis:6379")

CELERY_BROKER_URL = f"{REDIS_URL}/0"
CELERY_RESULT_BACKEND = f"{REDIS_URL}/1"

# Base URL to use when referring to full URLs within the Wagtail admin backend -

WAGTAILADMIN_BASE_URL = PROJECT_BACKEND_URL

# ======================
# Ollama — Mac 本机
# Ollama LLM
# ======================
OLLAMA_BASE_URL: object = config("OLLAMA_BASE_URL", default="http://ollama:11434")
OLLAMA_MODEL = config("OLLAMA_MODEL", default="llama3.2:latest")
OLLAMA_EMBED_MODEL = config("OLLAMA_EMBED_MODEL", default="nomic-embed-text:latest")

CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": f"{REDIS_URL}/2",
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
        }
    }
}

VITE_DEV_PORT = config("VITE_DEV_PORT", default="8080")
VITE_PREV_PORT = config("VITE_PREV_PORT", default="8080")

# CORS — 允许 Vite 开发服务器
CORS_ALLOWED_ORIGINS = [
    f"http://localhost:{VITE_DEV_PORT}",
    f"http://localhost:{VITE_PREV_PORT}",
    f"http://127.0.0.1:{VITE_DEV_PORT}",
    f"http://127.0.0.1:{VITE_PREV_PORT}",
    PROJECT_BACKEND_URL,
    PROJECT_URL,
]
# CSRF Settings
CSRF_TRUSTED_ORIGINS = [
    f"http://localhost:{VITE_DEV_PORT}",
    f"http://localhost:{VITE_PREV_PORT}",
    f"http://127.0.0.1:{VITE_DEV_PORT}",
    f"http://127.0.0.1:{VITE_PREV_PORT}",
    PROJECT_BACKEND_URL,
    PROJECT_URL,
]

CORS_ALLOW_CREDENTIALS = True

# API 路径不需要 CSRF
CSRF_EXEMPT_URLS = [r'^/api/']

ALLOWED_HOSTS = ["*"]

WAGTAIL_ENABLE_WHITESPACE_REDUCTION = True

# Allowed file extensions for documents in the document library.

WAGTAILDOCS_EXTENSIONS = ['csv', 'docx', 'key', 'odt', 'pdf', 'pptx', 'rtf', 'txt', 'xlsx', 'zip']

CELERY_BEAT_SCHEDULE = {
    "check-missing-tasks": {
        "task": "tasks.tasks.ensure_all_pairs_have_tasks",
        "schedule": 300,  # 每 5 分钟
    },
    "process-reports": {
        "task": "community.tasks.process_reports",
        "schedule": crontab(minute="*/30"),  # 每 30 分钟
    },
}
