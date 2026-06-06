# FEEDBACK
## Instalation
For the first Installation it is recommended to say that DDEV has to be installed. As a Mac User i had to use Homebrew to install DDEV. DDEV is a local onprem application that allows you to run your project in a local environment. It is a great tool for development and testing. You can find more information about DDEV [here](https://ddev.readthedocs.io/en/stable/).

## redis Start Error
In .ddev/redis the redis.conf file is missing. But in the docker-compose.redis.yaml file it has a reference to the redis.conf file which is missing, and is needed for the start.

## DDEV
DDEV is local and good for development, but it has a great overhead.
