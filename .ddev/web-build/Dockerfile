# .ddev/web-build/Dockerfile
ARG BASE_IMAGE
FROM $BASE_IMAGE

# 删除过期的 sury GPG key，重新获取
RUN rm -f /etc/apt/trusted.gpg.d/php.gpg /usr/share/keyrings/deb.sury.org-php.gpg \
    && curl -sSLo /usr/share/keyrings/deb.sury.org-php.gpg https://packages.sury.org/php/apt.gpg

# Install build dependencies required to compile Python 3.14
RUN apt-get update && apt-get install -y \
    wget \
    build-essential \
    libssl-dev \
    zlib1g-dev \
    libncurses5-dev \
    libncursesw5-dev \
    libreadline-dev \
    libsqlite3-dev \
    libgdbm-dev \
    libdb5.3-dev \
    libbz2-dev \
    libexpat1-dev \
    liblzma-dev \
    tk-dev \
    libffi-dev \
    pkg-config \
    default-libmysqlclient-dev \
    && rm -rf /var/lib/apt/lists/*

# Download, compile, and install Python 3.14 from source
WORKDIR /tmp
RUN wget https://www.python.org/ftp/python/3.14.0/Python-3.14.0.tgz \
    && tar xzf Python-3.14.0.tgz \
    && cd Python-3.14.0 \
    && ./configure --enable-optimizations --with-ensurepip=install \
    && make -j "$(nproc)" \
    && make altinstall \
    && cd / && rm -rf /tmp/Python-3.14.0*

# Create symlinks to make python3 point to Python 3.14 and pip available
RUN ln -sf /usr/local/bin/python3.14 /usr/local/bin/python3 \
    && ln -sf /usr/local/bin/python3.14 /usr/local/bin/python \
    && ln -sf /usr/local/bin/pip3.14 /usr/local/bin/pip3 \
    && ln -sf /usr/local/bin/pip3.14 /usr/local/bin/pip

WORKDIR /var/www/html