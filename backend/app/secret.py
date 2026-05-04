# secret.py

import os
from django.core.exceptions import ImproperlyConfigured

def get_secret(setting):
    try:
        return os.environ[setting]
    except KeyError:
        error_msg = "Set the {} environment variable".format(setting)
        raise ImproperlyConfigured(error_msg)
