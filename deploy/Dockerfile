# 多阶段构建：Node 构建静态站点，Nginx 提供静态托管
# 根路径构建：docker build -f deploy/Dockerfile -t autoware-learn-handbook .
# 根路径运行：docker run --rm -p 8080:80 autoware-learn-handbook
# 访问：http://localhost:8080/
#
# 子路径构建（BASE_PATH 需要以 / 开头并以 / 结尾）：
#   docker build -f deploy/Dockerfile --build-arg BASE_PATH=/autoware-learn/ -t autoware-learn-handbook:subpath .
#   docker run --rm -p 8080:80 autoware-learn-handbook:subpath
#   访问：http://localhost:8080/autoware-learn/
#   构建阶段会把 dist 放到镜像内 /usr/share/nginx/html/autoware-learn/，并把 404.html 放到站点根，
#   因此 deploy/nginx.conf 无需修改即可同时服务根路径与子路径镜像。

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG BASE_PATH=/
ENV BASE_PATH=${BASE_PATH}
RUN npm run build && \
    set -eu; \
    if [ "$BASE_PATH" = "/" ]; then \
      mkdir -p /app/site && cp -a docs/.vitepress/dist/. /app/site/; \
    else \
      prefix="$(printf '%s' "$BASE_PATH" | sed 's#^/##; s#/$##')"; \
      mkdir -p "/app/site/$prefix" && cp -a docs/.vitepress/dist/. "/app/site/$prefix/"; \
      cp docs/.vitepress/dist/404.html /app/site/404.html; \
    fi

FROM nginx:1.27-alpine
ARG BASE_PATH=/
ENV HEALTHCHECK_PATH=${BASE_PATH}
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/site /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1${HEALTHCHECK_PATH}" || exit 1
