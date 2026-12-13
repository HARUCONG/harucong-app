# harucong-app

하루콩 모바일 앱. Expo SDK 58, React Native, TypeScript로 개발합니다. 이 문서는 **어떻게 개발하는지**에 초점을 둡니다.

## 커밋 전 수동 검사

커밋하기 전에 아래를 **순서대로** 실행합니다. 하나라도 실패하면 고친 뒤 다시 돌립니다.

```bash
pnpm lint:fix          # 자동 수정 가능한 린트 이슈 정리
pnpm format            # Prettier 포맷 적용
pnpm lint              # 남은 린트 에러 없는지 확인
pnpm lint:boundaries   # FSD 레이어 경계 검사
pnpm test:run          # 테스트 1회
pnpm typecheck         # TypeScript 타입 검사
pnpm knip              # 미사용 파일·의존성 검사
```

그다음 스테이징·커밋합니다.

```bash
git add .
git commit -m "✨ feat: 예시 메시지"
```

`git commit` 시 Husky가 **자동으로** 한 번 더 검사합니다.

| 시점         | 검사                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | 스테이징된 파일에 **ESLint `--fix` + Prettier `--write`** (`lint-staged`). 전체 `pnpm format`이 아니라 **이번에 올리는 파일만** 포맷합니다. |
| `commit-msg` | **commitlint**로 커밋 메시지 형식 검사. 틀리면 커밋이 만들어지지 않습니다.                                                                  |

Prettier/ESLint가 파일을 수정하면, 그 변경이 스테이징에 안 들어 있을 수 있습니다. 그 경우 `git add` 후 다시 커밋하세요.  
메시지 규칙은 아래 「커밋 메시지」 절을 따릅니다. PowerShell에서는 **`-m`과 메시지 전체를 큰따옴표**로 감싸세요.

## 환경

| 도구    | 버전                       |
| ------- | -------------------------- |
| Node.js | >= 22.12 (`.nvmrc`: 22)    |
| pnpm    | 10.20.0 (`packageManager`) |
| Expo    | SDK 58                     |
| 앱      | Expo Go 또는 개발 빌드     |

```bash
corepack enable
corepack prepare pnpm@10.20.0 --activate
```

iOS 시뮬레이터 빌드는 macOS가 필요합니다. Windows에서는 Android 에뮬레이터 또는 Expo Go로 확인합니다.

## 시작

```bash
pnpm install
pnpm start
```

- 개발 서버: Metro. 터미널에서 `a`(Android), `i`(iOS), `w`(웹)을 누릅니다.
- 첫 화면: `src/app/index.tsx`
- 경로 alias: `@/` → `src/`
- 스킴: `harucong://`
- 번들 ID: `com.harucong.app` (iOS `bundleIdentifier`, Android `package`)

## 코드 품질 검사

코드는 ESLint·Prettier·Jest로 검사하고, 커밋 메시지는 commitlint로 검사합니다.

- `pnpm lint` / `format` / `test` / `typecheck` → **소스 코드** 품질
- `commitlint` (Husky `commit-msg`) → **커밋 메시지** 형식

### 명령어

| 명령                   | 하는 일                              |
| ---------------------- | ------------------------------------ |
| `pnpm start`           | Expo 개발 서버                       |
| `pnpm android`         | Android에서 열기                     |
| `pnpm ios`             | iOS에서 열기 (macOS)                 |
| `pnpm lint`            | ESLint 검사. 파일은 수정하지 않음    |
| `pnpm lint:fix`        | 자동 수정 가능한 린트만 반영         |
| `pnpm lint:boundaries` | FSD 역방향·수평 결합 래칫 검사       |
| `pnpm format`          | Prettier 적용 후 저장                |
| `pnpm format:check`    | 포맷만 검사                          |
| `pnpm test`            | Jest watch                           |
| `pnpm test:run`        | Jest 1회. 대상 `src/**/*.test.ts(x)` |
| `pnpm typecheck`       | `tsc --noEmit`                       |
| `pnpm knip`            | 미사용 파일·의존성 검사              |

이 PC에서는 Windows 앱 제어 정책이 Knip의 네이티브 파서(`.node`)를 막아 `pnpm knip`이 실행되지 않을 수 있습니다. 그 경우 GitHub Actions의 Knip 단계가 같은 검사를 수행합니다.

네이티브·웹 런타임 패키지(`expo-constants`, `expo-linking`, `expo-system-ui`, `react-native-screens`, `react-native-web`, `react-dom`, `@expo/metro-runtime`)는 앱 코드에서 직접 import하지 않습니다. `knip.json`의 `ignoreDependencies`에 두었습니다.

### Git hooks

| 훅           | 실행 내용                        |
| ------------ | -------------------------------- |
| `pre-commit` | `pnpm lint-staged`               |
| `commit-msg` | `pnpm exec commitlint --edit $1` |

`lint-staged` 대상:

| 파일          | 실행                                |
| ------------- | ----------------------------------- |
| `*.{ts,tsx}`  | `eslint --fix` → `prettier --write` |
| `*.{json,md}` | `prettier --write`                  |

### 커밋 메시지

`commitlint-config-gitmoji` 규칙을 따릅니다.

```
<gitmoji> <type>: <subject>
```

| 요소    | 규칙                                                                                         |
| ------- | -------------------------------------------------------------------------------------------- |
| gitmoji | **맨 앞 필수.** 이모지(`✨`) 또는 숏코드(`:sparkles:`). [gitmoji](https://gitmoji.dev/) 참고 |
| type    | **필수, 소문자.** 아래 표만 허용                                                             |
| subject | **필수.** 끝에 `.` 금지. header 전체 최대 100자                                              |

| type       | 용도                       |
| ---------- | -------------------------- |
| `feat`     | 새 기능                    |
| `fix`      | 버그 수정                  |
| `refactor` | 동작은 그대로인 구조 개선  |
| `chore`    | 빌드·설정·의존성·스캐폴드  |
| `docs`     | 문서만 변경                |
| `test`     | 테스트 추가·수정           |
| `style`    | 포맷·스타일만              |
| `build`    | 빌드 시스템                |
| `ci`       | CI 설정                    |
| `perf`     | 성능 개선                  |
| `revert`   | 이전 커밋 되돌림           |
| `wip`      | 작업 중 (머지 전에는 지양) |

```powershell
git commit -m ":tada: chore: 하루콩 앱 초기 스캐폴드 구성"
```

미리 검사:

```bash
echo ":tada: chore: 하루콩 앱 초기 스캐폴드 구성" | pnpm exec commitlint
```

## 버전 관리

버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따르고, 변경 이력은 루트 `CHANGELOG.md`에 적습니다. `package.json`의 `version`, `app.json`의 `expo.version`, Git 태그 `vX.Y.Z`를 맞춥니다.

| 올릴 자리                      | 언제               |
| ------------------------------ | ------------------ |
| **패치** (`0.1.0` → `0.1.1`)   | 버그 수정, QA 반영 |
| **마이너** (`0.1.0` → `0.2.0`) | 새 화면·기능       |
| **메이저** (`0.x` → `1.0.0`)   | 정식 오픈·큰 개편  |

`0.x`는 정식 오픈 전 구간입니다. 작업은 **develop**에서 준비하고, 태그·`main` 푸시는 릴리즈 담당자가 수행합니다.

## 코드를 어디에 둘까 (FSD)

의존 방향은 **위에서 아래만** 허용합니다.

```
app → widgets → features → entities → shared
```

웹 운영 저장소와 달리 라우트 레이어를 따로 두지 않습니다. Expo Router가 `src/app`을 파일 기반 라우트로 쓰기 때문에, `src/app`이 앱 진입과 화면 조립을 함께 담당합니다.

| 레이어      | 역할                                               | 예시                       |
| ----------- | -------------------------------------------------- | -------------------------- |
| `src/app/`  | 루트 Provider, URL ↔ 화면 조립                     | `_layout.tsx`, `index.tsx` |
| `widgets/`  | 여러 화면이 공유하는 큰 UI 블록                    | 탭 바, 앱 셸               |
| `features/` | 사용자 시나리오 (`ui` / `api` / `model` / `hooks`) | `features/auth`            |
| `entities/` | 화면 간 공유 도메인 모델                           | `entities/user`            |
| `shared/`   | 도메인에 묶이지 않는 공용 자원                     | `shared/config`            |
| `types/`    | 공유 타입                                          | API 생성 타입              |

새 기능을 추가할 때:

1. `features/<이름>/`에 UI·API·상태를 만들고 `index.ts`로 공개 API만 내보냅니다.
2. 여러 feature가 같이 쓰는 모델이면 `entities/`로 올립니다.
3. `src/app/`에서는 feature/widget을 가져와 화면으로 조립만 합니다.
4. `app`과 `widgets`는 `@/features/<name>`만 import합니다. 내부 경로를 직접 가져오지 않습니다.

레이어 위반은 ESLint `boundaries`와 `pnpm lint:boundaries`로 검사합니다. 하위 → 상위 참조(upward)는 허용하지 않습니다. 파일명은 kebab-case입니다. `src/app` 파일명은 Expo Router 규칙(`_layout.tsx`, `index.tsx`)을 따릅니다.

## 화면 추가

Expo Router **파일 기반 라우팅**입니다. `src/app/`에 파일을 추가하면 경로가 됩니다.

| 파일                     | URL          |
| ------------------------ | ------------ |
| `src/app/index.tsx`      | `/`          |
| `src/app/settings.tsx`   | `/settings`  |
| `src/app/users/[id].tsx` | `/users/:id` |

`experiments.typedRoutes`가 켜져 있어 경로 문자열을 타입으로 검사합니다.
