# Docker 개발/배포 환경

## 로컬 개발 환경 실행

```bash
# 08_deployer 디렉토리에서 실행
cd output/08_deployer

# 개발 서버 시작 (핫 리로드 포함)
docker-compose up

# 백그라운드 실행
docker-compose up -d

# 로그 확인
docker-compose logs -f [frontend|backend|redis|nginx]

# 중지
docker-compose down
```

## 접속 URL

- 프론트엔드: http://localhost (Nginx를 통해)
- 백엔드 API: http://localhost/api
- 직접 접속: http://localhost:3000 (프론트), http://localhost:4000 (백엔드)

## 프로덕션 빌드

```bash
# 이미지 빌드
docker-compose -f docker-compose.prod.yml build

# 프로덕션 실행
docker-compose -f docker-compose.prod.yml up -d
```

## 환경변수 설정

1. `06_backend_dev/.env` 파일을 `.env.example` 참고하여 생성
2. 프로덕션은 `06_backend_dev/.env.production` 파일 추가 생성

## 서비스 구성

| 서비스 | 이미지 | 포트 | 역할 |
|--------|--------|------|------|
| frontend | node:18-alpine | 3000 | Next.js 앱 |
| backend | node:18-alpine | 4000 | Express API |
| redis | redis:7-alpine | 6379 | 캐시/세션 |
| nginx | nginx:1.25-alpine | 80, 443 | 리버스 프록시 |
