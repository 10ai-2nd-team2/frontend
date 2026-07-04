export async function initializeApp() {
  // TODO: 사용자 정보, 인증 상태, 앱 설정 또는 초기 데이터 요청을 이곳에 연결합니다.
  await Promise.resolve();
}

export function waitForSplashPaint() {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(resolve);
    });
  });
}

export function minimumSplashDelay(duration = 2000) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration);
  });
}
