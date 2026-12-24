FROM dunglas/frankenphp:1-php8.5-trixie AS base

WORKDIR /app

RUN install-php-extensions pcntl pdo_pgsql redis


FROM base AS builder

COPY --from=composer/composer:2-bin /composer /usr/local/bin/composer

RUN apt-get update && apt-get install -y --no-install-recommends unzip

COPY composer.json composer.lock ./

RUN composer install --no-dev --no-interaction --no-scripts --no-autoloader

COPY . .

RUN mkdir -p bootstrap/cache storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views \
    && composer dump-autoload --no-dev --optimize \
    && composer check-platform-reqs --no-dev \
    && test -f public/frankenphp-worker.php


FROM builder AS runner

ENV APP_ENV=production
ENV APP_DEBUG=false
ENV LOG_CHANNEL=stderr

COPY --from=builder /app/ /app/

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && chown -R www-data:www-data storage bootstrap/cache /config/caddy /data/caddy

EXPOSE 8000

USER www-data

CMD ["php", "artisan", "octane:frankenphp", "--host=0.0.0.0", "--port=8000", "--workers=2"]