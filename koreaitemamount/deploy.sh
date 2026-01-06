#!/bin/bash

echo "🚀 Vercel 배포를 시작합니다..."
echo ""

# Vercel CLI가 설치되어 있는지 확인
if ! command -v vercel &> /dev/null; then
    echo "📦 Vercel CLI를 설치합니다..."
    npm install -g vercel
fi

echo "🔐 Vercel에 로그인합니다..."
vercel login

echo "📤 프로젝트를 배포합니다..."
vercel --prod

echo ""
echo "✅ 배포가 완료되었습니다!"

