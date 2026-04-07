# Task 1.1 - 백엔드 npm 프로젝트 초기화 및 Express/TypeScript 의존성 설치

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high

## 작업 내용

`output/06_backend_dev` 디렉토리에 Node.js 백엔드 프로젝트를 초기화하고 Express, TypeScript 관련 의존성을 설치했습니다.

## 수행 단계

1. `output/06_backend_dev` 디렉토리 생성
2. `npm init -y` 로 package.json 생성
3. 프로덕션 의존성 설치
   ```
   npm install express@4.18.2 typescript @types/node @types/express
   ```
4. 개발 의존성 설치
   ```
   npm install -D ts-node nodemon
   ```
5. package.json scripts 추가
6. `.gitignore` 파일 생성

## 생성된 파일

### `output/06_backend_dev/package.json`

```json
{
  "name": "06_backend_dev",
  "version": "1.0.0",
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "dependencies": {
    "@types/express": "^5.0.6",
    "@types/node": "^25.5.0",
    "express": "^4.18.2",
    "typescript": "^6.0.2"
  },
  "devDependencies": {
    "nodemon": "^3.1.14",
    "ts-node": "^10.9.2"
  }
}
```

### `output/06_backend_dev/.gitignore`

```
node_modules/
dist/
.env
.env.local
.env.*.local
*.log
npm-debug.log*
```

## 검증

- `npm install` 오류 없이 완료
- `node_modules` 디렉토리 생성 확인
- package.json에 모든 의존성 및 scripts 정상 기록 확인
