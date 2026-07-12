#!/bin/bash
cd "$(dirname "$0")" || exit 1
PORT=8124
while command -v lsof >/dev/null 2>&1 && lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT+1))
done
URL="http://127.0.0.1:$PORT/index.html"

SERVER_PID=""
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT" --bind 127.0.0.1 &
  SERVER_PID=$!
elif command -v python >/dev/null 2>&1; then
  python -m http.server "$PORT" --bind 127.0.0.1 &
  SERVER_PID=$!
elif command -v php >/dev/null 2>&1; then
  php -S "127.0.0.1:$PORT" &
  SERVER_PID=$!
elif command -v ruby >/dev/null 2>&1; then
  ruby -run -e httpd . -p "$PORT" -b 127.0.0.1 &
  SERVER_PID=$!
else
  echo "启动失败：未找到 Python、PHP 或 Ruby。"
  echo "请安装 Python 3 后再次运行。"
  read -r -p "按回车关闭……"
  exit 1
fi

sleep 1
if ! kill -0 "$SERVER_PID" >/dev/null 2>&1; then
  echo "本地服务器启动失败。"
  read -r -p "按回车关闭……"
  exit 1
fi

if command -v open >/dev/null 2>&1; then
  open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL"
fi

echo "网站已启动：$URL"
echo "请保持此终端窗口开启；关闭窗口后网站停止。"
trap 'kill "$SERVER_PID" 2>/dev/null' EXIT INT TERM
wait "$SERVER_PID"
