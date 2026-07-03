import { useEffect } from "react";
import splashLogo from "../../assets/splash-logo.png";
import "./SplashScreen.css";

export default function SplashScreen() {
  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
    };
  }, []);

  return (
    <div className="splash-screen" role="status" aria-label="앱을 불러오는 중입니다">
      <div className="splash-screen__content">
        <img
          className="splash-screen__logo"
          src={splashLogo}
          alt="채워줘, 홈즈! 인테리어·가구 서비스"
        />
        <div className="splash-screen__spinner" aria-hidden="true" />
        <span className="splash-screen__sr-only">앱을 불러오는 중입니다.</span>
      </div>
    </div>
  );
}
