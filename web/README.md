# AI 가구 자동 배치 React 웹앱

이 폴더는 Azure Static Web Apps에 배포할 React/Vite 프론트엔드입니다.

브라우저에서는 FastAPI 주소를 직접 호출하지 않고 `/api/render`만 호출합니다.  
Azure Static Web Apps의 `api/render` 함수가 VM의 FastAPI `/render`로 요청을 프록시합니다.

## 배포 구조

```text
web/                 React + Vite 정적 프론트엔드
api/                 Azure Static Web Apps Functions
  src/functions/
    render.js        /api/render -> FastAPI /render 프록시
VM FastAPI           실제 이미지 합성 처리
PostgreSQL / Blob    가구 메타데이터와 이미지/GLB 저장소
```

## Azure Static Web Apps 설정

GitHub와 Azure Static Web Apps를 연결할 때 빌드 설정을 아래처럼 지정하세요.

| 항목 | 값 |
| --- | --- |
| App location | `web` |
| Api location | `api` |
| Output location | `dist` |
| Build command | `npm run build` |

## Azure 환경 변수

Static Web Apps 리소스에는 아래 Application setting을 추가하세요.

```text
API_TARGET_BASE_URL=http://20.214.186.172:8000
```

프론트의 Azure TTS는 Vite 빌드 시점 env를 사용하므로, GitHub repository secrets에도 아래 값을 추가해야 합니다.

```text
VITE_AZURE_SPEECH_KEY=...
VITE_AZURE_SPEECH_REGION=koreacentral
VITE_AZURE_SPEECH_VOICE=ko-KR-SunHiNeural
```

나중에 FastAPI에 도메인과 HTTPS를 붙이면 아래처럼 바꾸면 됩니다.

```text
API_TARGET_BASE_URL=https://api.example.com
```

## 로컬 실행

프론트엔드만 빠르게 확인할 때:

```powershell
cd C:\Users\EL071\Documents\Codex\2026-06-25\00\web
npm install
$env:API_TARGET_BASE_URL="http://20.214.186.172:8000"
npm run dev
```

브라우저:

```text
http://localhost:5173
```

로컬 개발 중에는 Vite가 `/api/render` 요청을 VM FastAPI의 `/render`로 프록시합니다.

## FastAPI가 받아야 하는 요청 형태

React 앱은 `multipart/form-data`로 아래 필드를 보냅니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `room_image` | file | 사용자가 업로드한 빈방 사진 |
| `request` | string(JSON) | 방 크기, 테마, 선택 가구 정보 |

`request` 예시:

```json
{
  "room_width_m": 3.6,
  "room_depth_m": 4.2,
  "theme": "white",
  "furniture_types": ["bed", "sofa_table", "sofa", "vanity"]
}
```

## FastAPI 응답 형태

React 앱은 아래 중 하나를 결과 이미지로 인식합니다.

```json
{
  "result_image_url": "https://storage.blob.core.windows.net/outputs/result.png"
}
```

또는:

```json
{
  "image_url": "https://storage.blob.core.windows.net/outputs/result.png"
}
```

또는:

```json
{
  "result_base64": "data:image/png;base64,..."
}
```

## Git 배포

코드 수정 후:

```powershell
git add web api
git commit -m "Add React static web app for furniture composer"
git push
```

GitHub에 push되면 Azure Static Web Apps가 자동으로 다시 배포합니다.
