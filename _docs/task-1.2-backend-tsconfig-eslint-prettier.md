# Task 1.2 - 백엔드 tsconfig.json 및 ESLint/Prettier 설정

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **의존성:** Task 1.1

## 작업 내용

`output/06_backend_dev`에 TypeScript 컴파일러 설정과 코드 품질 도구(ESLint, Prettier)를 구성했습니다.

## 수행 단계

1. `tsconfig.json` 생성 (target: ES2022, module: commonjs, strict: true 등)
2. ESLint / Prettier 의존성 설치
   ```
   npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier eslint-config-prettier eslint-plugin-prettier --legacy-peer-deps
   ```
3. `eslint.config.js` 생성 (ESLint v10 flat config 형식)
4. `.prettierrc` 생성
5. package.json에 `lint`, `format` scripts 추가

## 특이사항

- TypeScript 6.0.2가 설치되어 있어 `@typescript-eslint` peer dep 충돌 → `--legacy-peer-deps`로 해결
- ESLint v10은 `.eslintrc.json` 대신 `eslint.config.js` (flat config) 형식 사용

## 생성된 파일

### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  }
}
```

### `.prettierrc`
```json
{
  "singleQuote": true,
  "semi": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "endOfLine": "lf"
}
```

### `eslint.config.js`
- `@typescript-eslint/parser` 사용
- TypeScript 권장 규칙 + Prettier 통합
- `no-unused-vars`, `no-explicit-any` 규칙 설정

### package.json scripts 추가
```json
"lint": "eslint src/**/*.ts",
"format": "prettier --write src/**/*.ts"
```

## 검증

- `tsc --noEmit`: 오류 없이 완료
- `eslint src/test.ts`: 미사용 변수 오류 정상 감지 (ESLint 동작 확인)
