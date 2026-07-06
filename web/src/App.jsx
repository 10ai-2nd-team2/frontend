import { useEffect, useMemo, useRef, useState } from "react";
import RoomView from "./RoomView.jsx";

import SplashScreen from "./components/SplashScreen/SplashScreen.jsx";
import {
  initializeApp,
  minimumSplashDelay,
  waitForSplashPaint,
} from "./app/initializeApp.js";
import { SplashScreen as NativeSplashScreen } from "@capacitor/splash-screen";
import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";

const FURNITURE_IMAGE_BASE_URL =
  "https://10ai2ndteam2storage.blob.core.windows.net/";

function buildAzureSsml(text) {
  const safeText = String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `<speak version='1.0' xml:lang='ko-KR'><voice xml:lang='ko-KR' xml:gender='Female' name='${AZURE_SPEECH_VOICE}'>${safeText}</voice></speak>`;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      resolve(dataUrl.slice(dataUrl.indexOf(",") + 1));
    };
    reader.readAsDataURL(blob);
  });
}

function getImageExtension(contentType) {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
}

const T = {
  bed: "\uce68\ub300",
  sofaTable: "\uc18c\ud30c \ud14c\uc774\ube14",
  sofa: "\uc18c\ud30c",
  cabinet: "서랍",
  resultUrlMissing:
    "\uc11c\ubc84 \uc751\ub2f5\uc5d0 \uacb0\uacfc \uc774\ubbf8\uc9c0 \uc8fc\uc18c\uac00 \uc5c6\uc2b5\ub2c8\ub2e4.",
  selectFurniture:
    "\ucd5c\uc18c 1\uac1c \uc774\uc0c1\uc758 \uac00\uad6c\ub97c \uc120\ud0dd\ud574 \uc8fc\uc138\uc694.",
  invalidWidth:
    "\ubc29 \uac00\ub85c \uae38\uc774\ub97c \uc62c\ubc14\ub974\uac8c \uc785\ub825\ud574 \uc8fc\uc138\uc694.",
  invalidDepth:
    "\ubc29 \uc138\ub85c \uae38\uc774\ub97c \uc62c\ubc14\ub974\uac8c \uc785\ub825\ud574 \uc8fc\uc138\uc694.",
  uploadRoom:
    "\ube48\ubc29 \uc0ac\uc9c4\uc744 \uc5c5\ub85c\ub4dc\ud574 \uc8fc\uc138\uc694.",
  processing:
    "\uc11c\ubc84\uc5d0\uc11c \uac00\uad6c \ubc30\uce58\uc640 \ud569\uc131\uc744 \uc9c4\ud589 \uc911\uc785\ub2c8\ub2e4. \uc7a0\uc2dc\ub9cc \uae30\ub2e4\ub824 \uc8fc\uc138\uc694.",
  done: "\ud569\uc131\uc774 \uc644\ub8cc\ub418\uc5c8\uc2b5\ub2c8\ub2e4.",
  failed: "\ud569\uc131 \uc2e4\ud328",
  serverError: "\uc11c\ubc84 \uc624\ub958",
  title: "채워줘, 홈즈!",
  hero: "\ube48\ubc29 \uc0ac\uc9c4\uacfc \uc2e4\uc81c \ubc29 \ud06c\uae30\ub97c \uc785\ub825\ud558\uace0, \uc0c9\uc0c1 \ud14c\ub9c8\uc640 \uc6d0\ud558\ub294 \uac00\uad6c\ub97c \uc120\ud0dd\ud558\uba74 AI\uac00 \ub370\uc774\ud130\ubca0\uc774\uc2a4\uc758 \uac00\uad6c \uc815\ubcf4\ub97c \ubc14\ud0d5\uc73c\ub85c \uc790\ub3d9 \ubc30\uce58 \uc774\ubbf8\uc9c0\ub97c \uc0dd\uc131\ud569\ub2c8\ub2e4.",
  inputInfo: "\uc785\ub825 \uc815\ubcf4",
  inputHelp:
    "\ubc29 \uc0ac\uc9c4, \uc2e4\uc81c \ud06c\uae30, \uc0c9\uc0c1 \ud14c\ub9c8, \ubc30\uce58\ud560 \uac00\uad6c\ub97c \uc120\ud0dd\ud574 \uc8fc\uc138\uc694.",
  roomPhoto: "\ube48\ubc29 \uc0ac\uc9c4",
  roomWidth: "\ubc29 \uac00\ub85c \uae38\uc774(m)",
  roomDepth: "\ubc29 \uc138\ub85c \uae38\uc774(m)",
  theme: "\uc0c9\uc0c1 \ud14c\ub9c8",
  brand: "\ube0c\ub79c\ub4dc",
  hanssem: "\ud55c\uc0d8",
  dongsuh: "\ub3d9\uc11c",
  white: "\ud654\uc774\ud2b8",
  wood: "우드",
  furnitureSelect: "\ubc30\uce58\ud560 \uac00\uad6c \uc120\ud0dd",
  selectedPrefix: "\ud604\uc7ac",
  selectedSuffix:
    "\uac1c \uac00\uad6c\uac00 \uc120\ud0dd\ub418\uc5b4 \uc788\uc2b5\ub2c8\ub2e4.",
  use: "\uc0ac\uc6a9",
  exclude: "\uc81c\uc678",
  submit: "\ud569\uc131\ud558\uae30",
  submitting: "\ud569\uc131 \uc911...",
  previewTitle: "빈방 사진",
  previewEmpty:
    "\ubc29 \uc0ac\uc9c4\uc744 \uc5c5\ub85c\ub4dc\ud558\uba74 \uc5ec\uae30\uc5d0 \ud45c\uc2dc\ub429\ub2c8\ub2e4.",
  resultTitle: "합성 결과",
  resultEmpty:
    "\ud569\uc131 \uacb0\uacfc\uac00 \uc5ec\uae30\uc5d0 \ud45c\uc2dc\ub429\ub2c8\ub2e4.",
  download: "다운로드",
  placementReason: "\ubc30\uce58 \uc774\uc720",
  previewAlt: "\uc5c5\ub85c\ub4dc\ud55c \ube48\ubc29 \ubbf8\ub9ac\ubcf4\uae30",
  resultAlt: "AI \uac00\uad6c \ud569\uc131 \uacb0\uacfc",
};

const FURNITURE_OPTIONS = [
  { key: "bed", label: T.bed, description: "bed" },
  { key: "sofa_table", label: T.sofaTable, description: "sofa table" },
  { key: "sofa", label: T.sofa, description: "sofa" },
  { key: "cabinet", label: T.cabinet, description: "cabinet" },
];

const INITIAL_SELECTIONS = {
  bed: true,
  sofa_table: true,
  sofa: true,
  cabinet: true,
};

const LOADING_MESSAGES = [
  "빈방 구조를 분석하는 중입니다.",
  "선택한 조건에 맞는 가구를 찾는 중입니다.",
  "방 크기와 동선을 고려해 배치를 계산하는 중입니다.",
  "가구 이미지를 자연스럽게 합성하는 중입니다.",
];

function looksLikeBase64Image(value) {
  if (!value || typeof value !== "string") return false;

  const cleaned = value.trim();

  if (cleaned.startsWith("data:image")) return true;
  if (
    cleaned.startsWith("http://") ||
    cleaned.startsWith("https://") ||
    cleaned.startsWith("blob:")
  )
    return true;
  if (cleaned.startsWith("iVBORw0KGgo") || cleaned.startsWith("/9j/"))
    return true;

  return cleaned.length > 1000 && /^[A-Za-z0-9+/=\r\n]+$/.test(cleaned);
}

function normalizeImageSource(value) {
  if (!looksLikeBase64Image(value)) return "";

  const cleaned = value.trim();

  if (cleaned.startsWith("data:image")) return cleaned;
  if (
    cleaned.startsWith("http://") ||
    cleaned.startsWith("https://") ||
    cleaned.startsWith("blob:")
  )
    return cleaned;

  return `data:image/png;base64,${cleaned}`;
}

function findBase64Image(responseData) {
  if (!responseData) return "";

  if (typeof responseData === "string") {
    return normalizeImageSource(responseData);
  }

  if (Array.isArray(responseData)) {
    for (const item of responseData) {
      const nested = findBase64Image(item);
      if (nested) return nested;
    }
    return "";
  }

  if (typeof responseData !== "object") return "";

  const preferredKeys = [
    "composite_image",
    "result_base64",
    "image_base64",
    "result_image_base64",
    "rendered_image_base64",
    "base64",
    "image",
    "result_image",
    "result",
    "output",
    "data",
  ];

  for (const key of preferredKeys) {
    const src = findBase64Image(responseData[key]);
    if (src) return src;
  }

  for (const value of Object.values(responseData)) {
    const src = findBase64Image(value);
    if (src) return src;
  }

  return "";
}
function parseResult(responseData) {
  if (typeof responseData === "string") {
    const src = normalizeImageSource(responseData);
    if (src) return src;
  }

  if (responseData?.result_image_url) return responseData.result_image_url;
  if (responseData?.image_url) return responseData.image_url;
  if (responseData?.url) return responseData.url;

  const base64Src = findBase64Image(responseData);
  if (base64Src) return base64Src;

  throw new Error(T.resultUrlMissing);
}

function cleanReasonText(value) {
  if (!value || typeof value !== "string") return "";

  return (
    value
      .replace(/```[a-zA-Z]*/g, "")
      .replace(/```/g, "")
      .replace(/^\s*---\s*$/gm, "")
      .replace(/\*\*/g, "")
      .replace(/`([^`]+)`/g, "$1")
      // 좌표/회전값이 들어간 괄호는 통째로 제거
      .replace(
        /[（(][^）)]*(?:pos[_-]?[wdhxy]|rot[_-]?deg|rotation|좌표|회전)[^）)]*[）)]/gi,
        "",
      )
      // 영어 내부 코드명 제거
      .replace(
        /\s*[（(]\s*(?:bed|sofa|sofaTable|sofa_table|cabinet|dresser|vanity|tvStand|table)\s*[）)]\s*/gi,
        " ",
      )
      // 괄호 밖에 남은 좌표/회전 토큰 제거. pos_w, pos_d, pos w, pos-d 전부 처리
      .replace(
        /\b(?:pos\s*[_-]?\s*[wdhxy]|rot\s*[_-]?\s*deg|rotation)\s*[:=：]\s*-?\d+(?:\.\d+)?\s*(?:m|도|degree|degrees)?\s*(?:으로|로)?\s*(?:설정(?:하여|했습니다)?)?/gi,
        "",
      )
      // x/y/w/d/h 단독 수치 토큰 제거
      .replace(/\b(?:x|y|w|d|h)\s*[:=：]\s*-?\d+(?:\.\d+)?\s*m?/gi, "")
      // 혹시 토큰 이름만 남았을 때 제거
      .replace(/\b(?:pos\s*[_-]?\s*[wdhxy]|rot\s*[_-]?\s*deg|rotation)\b/gi, "")
      // 사용자 설명에는 불필요한 정확한 미터 수치 제거
      .replace(/(?:약|최소)?\s*-?\d+(?:\.\d+)?\s*m\s*(?:이상|정도)?/g, "")
      .replace(/[（(]\s*[,，:：;；]?\s*[）)]/g, "")
      .replace(/\s+([,.，。])/g, "$1")
      .replace(/([:：])\s*[,，]/g, "$1")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}
function parseResponseData(rawData) {
  if (typeof rawData !== "string") return rawData;

  const trimmed = rawData.trim();

  if (!trimmed) return rawData;

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return rawData;
    }
  }

  return rawData;
}

function getFurnitureImageUrl(item) {
  if (!item || typeof item !== "object") return "";

  const explicitUrl =
    item.image_url ||
    item.imageUrl ||
    item.blob_url ||
    item.blobUrl ||
    item.thumbnail_url ||
    item.thumbnailUrl ||
    item.product_image_url ||
    item.productImageUrl ||
    item.image ||
    item.image_src ||
    item.imageSrc ||
    "";

  if (explicitUrl) return explicitUrl;

  if (item.id) {
    return `outputs/image/${item.id}.png`;
  }

  return "";
}

function normalizeFurnitureImageUrl(value) {
  if (!value || typeof value !== "string") return "";

  const trimmed = value.trim();

  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return new URL(
    trimmed.replace(/\\/g, "/").replace(/^\/+/, ""),
    FURNITURE_IMAGE_BASE_URL,
  ).toString();
}
function parseReason(responseData) {
  const parsedData = parseResponseData(responseData);

  if (!parsedData) return "";

  if (typeof parsedData === "string") {
    const reasonMatch = parsedData.match(
      /"reason"\s*:\s*"([\s\S]*?)"\s*,\s*"composite_image"/,
    );
    if (reasonMatch?.[1]) {
      return cleanReasonText(
        reasonMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"'),
      );
    }
    return "";
  }

  if (typeof parsedData !== "object") return "";

  const reason =
    parsedData.reason ||
    parsedData.comment ||
    parsedData.explanation ||
    parsedData.message;

  if (typeof reason === "string") return cleanReasonText(reason);
  if (Array.isArray(reason))
    return cleanReasonText(reason.filter(Boolean).join("\n"));

  return "";
}

function parseSelectedFurnitures(responseData) {
  const parsedData = parseResponseData(responseData);

  if (!parsedData || typeof parsedData !== "object") return [];

  const candidates = [
    parsedData.selected_furnitures,
    parsedData.matched_furnitures,
    parsedData.furnitures,
    parsedData.items,
  ];

  const list = candidates.find(Array.isArray);

  if (!list) return [];

  return list
    .filter((item) => item && typeof item === "object")
    .map((item, index) => ({
      id: item.id || `${item.category || "furniture"}-${index}`,
      name: item.name || item.title || item.category || "가구",
      category: item.category || "",
      price: item.price ?? item.price_won ?? item.cost ?? null,
      productUrl: item.product_url || item.url || item.link || "",
      imageUrl: normalizeFurnitureImageUrl(getFurnitureImageUrl(item)),
    }));
}

function parseScene(responseData) {
  const parsedData = parseResponseData(responseData);

  if (!parsedData || typeof parsedData !== "object") {
    return null;
  }

  const scene = parsedData.scene;

  if (!scene || typeof scene !== "object") {
    return null;
  }

  if (!scene.room || typeof scene.room !== "object") {
    return null;
  }

  const furniture = Array.isArray(scene.furniture) ? scene.furniture : [];

  return {
    room: {
      width: Number(scene.room.width) || 0,
      depth: Number(scene.room.depth) || 0,
      height: Number(scene.room.height) || 2.4,
    },
    furniture: furniture
      .filter((item) => item && typeof item === "object" && item.glb_url)
      .map((item) => ({
        name: item.name || "furniture",
        glb_url: item.glb_url,
        position: Array.isArray(item.position) ? item.position : [0, 0, 0],
        rotation_deg: Number(item.rotation_deg) || 0,
        size_m: Array.isArray(item.size_m) ? item.size_m : [],
      })),
  };
}

function formatPrice(value) {
  if (value === null || value === undefined || value === "")
    return "가격 정보 없음";

  const number = Number(value);

  if (!Number.isFinite(number)) return String(value);

  return `${number.toLocaleString("ko-KR")}원`;
}

function buildRequestPayload({
  roomWidthM,
  roomDepthM,
  theme,
  brand,
  selections,
}) {
  const furnitureTypes = Object.entries(selections)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);

  if (furnitureTypes.length === 0) {
    throw new Error(T.selectFurniture);
  }

  const width = Number(roomWidthM);
  const depth = Number(roomDepthM);

  if (!Number.isFinite(width) || width <= 0) {
    throw new Error(T.invalidWidth);
  }

  if (!Number.isFinite(depth) || depth <= 0) {
    throw new Error(T.invalidDepth);
  }

  return {
    room_width_m: width,
    room_depth_m: depth,
    theme,
    brand,
    furniture_types: furnitureTypes,
  };
}

export default function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isSplashReady, setIsSplashReady] = useState(false);
  const [roomImage, setRoomImage] = useState(null);
  const [roomWidthM, setRoomWidthM] = useState("");
  const [roomDepthM, setRoomDepthM] = useState("");
  const [theme, setTheme] = useState("white");
  const [brand, setBrand] = useState("hanssem");
  const [selections, setSelections] = useState(INITIAL_SELECTIONS);
  const [status, setStatus] = useState({ message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultImageUrl, setResultImageUrl] = useState("");
  const [resultReason, setResultReason] = useState("");
  const [resultFurnitures, setResultFurnitures] = useState([]);
  const [resultScene, setResultScene] = useState(null);
  const [isRoomViewOpen, setIsRoomViewOpen] = useState(false);
  const [isResultExpanded, setIsResultExpanded] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const previewPanelRef = useRef(null);
  const ttsAbortRef = useRef(null);

  useEffect(() => {
    if (!isSplashReady) return undefined;

    let isMounted = true;

    async function startApp() {
      try {
        await NativeSplashScreen.hide();
      } catch (error) {
        console.warn("네이티브 스플래시 종료에 실패했습니다.", error);
      }

      try {
        await waitForSplashPaint();
        await Promise.all([initializeApp(), minimumSplashDelay()]);
      } catch (error) {
        console.error("앱 초기화에 실패했습니다.", error);
      } finally {
        if (isMounted) setIsAppLoading(false);
      }
    }

    startApp();

    return () => {
      isMounted = false;
    };
  }, [isSplashReady]);

  const previewUrl = useMemo(() => {
    if (!roomImage) return "";
    return URL.createObjectURL(roomImage);
  }, [roomImage]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
  useEffect(() => {
    return () => {
      if (ttsAbortRef.current) {
        ttsAbortRef.current.abort();
        ttsAbortRef.current = null;
      }

      const audio = window.__holmesTtsAudio;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      if (window.__holmesTtsAudioUrl) {
        URL.revokeObjectURL(window.__holmesTtsAudioUrl);
      }
      window.__holmesTtsAudio = null;
      window.__holmesTtsAudioUrl = null;
    };
  }, []);

  useEffect(() => {
    if (!isResultExpanded) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsResultExpanded(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isResultExpanded]);
  useEffect(() => {
    if (!isSubmitting) {
      setLoadingStepIndex(0);
      return undefined;
    }

    const timer = window.setInterval(() => {
      setLoadingStepIndex((prev) =>
        Math.min(prev + 1, LOADING_MESSAGES.length - 1),
      );
    }, 1800);

    return () => window.clearInterval(timer);
  }, [isSubmitting]);

  const selectedFurnitureCount =
    Object.values(selections).filter(Boolean).length;
  const loadingMessage =
    LOADING_MESSAGES[Math.min(loadingStepIndex, LOADING_MESSAGES.length - 1)];

  async function handleSpeakReason() {
    if (!resultReason) return;
    if (isTtsLoading || isTtsPlaying) return;

    const cleanText = resultReason
      .replace(/```[a-zA-Z]*/g, "")
      .replace(/```/g, "")
      .replace(/###/g, "")
      .replace(/\*\*/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

    if (!cleanText) return;

    try {
      handleStopSpeak(false);

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setIsTtsLoading(true);

      const response = await fetch(
        `${"https://gong-gan.koreacentral.cloudapp.azure.com"}/api/tts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: cleanText,
            voice: "ko-KR-SunHiNeural",
          }),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        let message = "";
        try {
          const data = await response.json();
          message = data.detail || "";
        } catch {
          message = await response.text();
        }
        throw new Error(`음성 요청 실패: ${response.status} ${message}`);
      }

      const audioBlob = await response.blob();
      const typedBlob =
        audioBlob.type && audioBlob.type.startsWith("audio")
          ? audioBlob
          : new Blob([audioBlob], { type: "audio/mpeg" });

      let audioSrc;
      let cleanupFile = null;

      if (Capacitor.isNativePlatform()) {
        // 앱(Capacitor): mp3를 파일로 저장 후 convertFileSrc로 재생
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            // "data:audio/mpeg;base64,XXXX" 에서 XXXX만 추출
            const result = reader.result;
            const comma = result.indexOf(",");
            resolve(comma >= 0 ? result.slice(comma + 1) : result);
          };
          reader.onerror = () => reject(new Error("오디오 변환 실패"));
          reader.readAsDataURL(typedBlob);
        });

        const fileName = `tts_${Date.now()}.mp3`;

        await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Cache,
        });

        const uriResult = await Filesystem.getUri({
          path: fileName,
          directory: Directory.Cache,
        });

        audioSrc = Capacitor.convertFileSrc(uriResult.uri);

        // 재생 후 임시 파일 삭제용
        cleanupFile = async () => {
          try {
            await Filesystem.deleteFile({
              path: fileName,
              directory: Directory.Cache,
            });
          } catch (e) {
            console.warn("임시 오디오 삭제 실패:", e);
          }
        };
      } else {
        // 웹(브라우저): blob URL 방식
        audioSrc = URL.createObjectURL(typedBlob);
      }

      const audio = new Audio();
      audio.preload = "auto";
      audio.setAttribute("playsinline", "true");
      audio.setAttribute("webkit-playsinline", "true");
      audio.src = audioSrc;

      window.__holmesTtsAudio = audio;
      // 웹이면 blob URL을 저장(정리용), 앱이면 파일 정리 함수 저장
      window.__holmesTtsAudioUrl = Capacitor.isNativePlatform()
        ? null
        : audioSrc;
      window.__holmesTtsCleanupFile = cleanupFile;

      const cleanup = () => {
        if (window.__holmesTtsAudioUrl) {
          URL.revokeObjectURL(window.__holmesTtsAudioUrl);
        }
        if (window.__holmesTtsCleanupFile) {
          window.__holmesTtsCleanupFile();
        }
        window.__holmesTtsAudio = null;
        window.__holmesTtsAudioUrl = null;
        window.__holmesTtsCleanupFile = null;
      };

      audio.onended = () => {
        cleanup();
        setIsTtsPlaying(false);
        setIsTtsLoading(false);
      };

      audio.onerror = () => {
        const err = audio.error;
        console.error("audio error:", err && err.code, err && err.message);
        cleanup();
        setIsTtsPlaying(false);
        setIsTtsLoading(false);
        alert("음성 재생에 실패했습니다. code=" + (err ? err.code : "unknown"));
      };

      setIsTtsLoading(false);
      setIsTtsPlaying(true);
      ttsAbortRef.current = null;

      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error(error);
        alert(error.message || "음성 재생 중 오류가 발생했습니다.");
      }
      setIsTtsLoading(false);
      setIsTtsPlaying(false);
      ttsAbortRef.current = null;
    }
  }

  async function handleSpeakReason() {
    if (!resultReason) return;
    if (isTtsLoading || isTtsPlaying) return;

    const cleanText = resultReason
      .replace(/```[a-zA-Z]*/g, "")
      .replace(/```/g, "")
      .replace(/###/g, "")
      .replace(/\*\*/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

    if (!cleanText) return;

    try {
      handleStopSpeak(false);

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setIsTtsLoading(true);

      const response = await fetch(
        `${"https://gong-gan.koreacentral.cloudapp.azure.com"}/api/tts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: cleanText,
            voice: "ko-KR-SunHiNeural",
          }),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        let message = "";
        try {
          const data = await response.json();
          message = data.detail || "";
        } catch {
          message = await response.text();
        }
        throw new Error(`음성 요청 실패: ${response.status} ${message}`);
      }

      const audioBlob = await response.blob();
      const typedBlob =
        audioBlob.type && audioBlob.type.startsWith("audio")
          ? audioBlob
          : new Blob([audioBlob], { type: "audio/mpeg" });

      let audioSrc;
      let cleanupFile = null;

      if (Capacitor.isNativePlatform()) {
        // 앱(Capacitor): mp3를 파일로 저장 후 convertFileSrc로 재생
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            // "data:audio/mpeg;base64,XXXX" 에서 XXXX만 추출
            const result = reader.result;
            const comma = result.indexOf(",");
            resolve(comma >= 0 ? result.slice(comma + 1) : result);
          };
          reader.onerror = () => reject(new Error("오디오 변환 실패"));
          reader.readAsDataURL(typedBlob);
        });

        const fileName = `tts_${Date.now()}.mp3`;

        await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Cache,
        });

        const uriResult = await Filesystem.getUri({
          path: fileName,
          directory: Directory.Cache,
        });

        audioSrc = Capacitor.convertFileSrc(uriResult.uri);

        // 재생 후 임시 파일 삭제용
        cleanupFile = async () => {
          try {
            await Filesystem.deleteFile({
              path: fileName,
              directory: Directory.Cache,
            });
          } catch (e) {
            console.warn("임시 오디오 삭제 실패:", e);
          }
        };
      } else {
        // 웹(브라우저): blob URL 방식
        audioSrc = URL.createObjectURL(typedBlob);
      }

      const audio = new Audio();
      audio.preload = "auto";
      audio.setAttribute("playsinline", "true");
      audio.setAttribute("webkit-playsinline", "true");
      audio.src = audioSrc;

      window.__holmesTtsAudio = audio;
      // 웹이면 blob URL을 저장(정리용), 앱이면 파일 정리 함수 저장
      window.__holmesTtsAudioUrl = Capacitor.isNativePlatform()
        ? null
        : audioSrc;
      window.__holmesTtsCleanupFile = cleanupFile;

      const cleanup = () => {
        if (window.__holmesTtsAudioUrl) {
          URL.revokeObjectURL(window.__holmesTtsAudioUrl);
        }
        if (window.__holmesTtsCleanupFile) {
          window.__holmesTtsCleanupFile();
        }
        window.__holmesTtsAudio = null;
        window.__holmesTtsAudioUrl = null;
        window.__holmesTtsCleanupFile = null;
      };

      audio.onended = () => {
        cleanup();
        setIsTtsPlaying(false);
        setIsTtsLoading(false);
      };

      audio.onerror = () => {
        const err = audio.error;
        console.error("audio error:", err && err.code, err && err.message);
        cleanup();
        setIsTtsPlaying(false);
        setIsTtsLoading(false);
        alert("음성 재생에 실패했습니다. code=" + (err ? err.code : "unknown"));
      };

      setIsTtsLoading(false);
      setIsTtsPlaying(true);
      ttsAbortRef.current = null;

      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error(error);
        alert(error.message || "음성 재생 중 오류가 발생했습니다.");
      }
      setIsTtsLoading(false);
      setIsTtsPlaying(false);
      ttsAbortRef.current = null;
    }
  }

  async function handleDownloadImage() {
    if (!resultImageUrl) return;

    try {
      const response = await fetch(resultImageUrl);
      if (!response.ok) {
        throw new Error(`이미지 요청 실패: ${response.status}`);
      }

      const blob = await response.blob();
      const extension = getImageExtension(blob.type);
      const fileName = `합성결과-${Date.now()}.${extension}`;

      if (Capacitor.isNativePlatform()) {
        const base64Data = await blobToBase64(blob);
        await Filesystem.writeFile({
          path: `채워줘홈즈/${fileName}`,
          data: base64Data,
          directory: Directory.Documents,
          recursive: true,
        });
        alert(`이미지를 문서/채워줘홈즈/${fileName}에 저장했습니다.`);
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error("이미지 다운로드에 실패했습니다.", error);
      alert(error.message || "이미지 다운로드에 실패했습니다.");
    }
  }

  function updateFurnitureSelection(key, value) {
    setSelections((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    handleStopSpeak(false);
    setResultImageUrl("");
    setResultReason("");
    setResultFurnitures([]);
    setResultScene(null);
    setIsRoomViewOpen(false);
    setIsResultExpanded(false);

    if (!roomImage) {
      setStatus({ message: T.uploadRoom, type: "error" });
      return;
    }

    let requestJson;

    try {
      requestJson = buildRequestPayload({
        roomWidthM,
        roomDepthM,
        theme,
        brand,
        selections,
      });
    } catch (error) {
      setStatus({ message: error.message, type: "error" });
      return;
    }

    const formData = new FormData();
    formData.append("image", roomImage);
    formData.append("room_w", String(requestJson.room_width_m));
    formData.append("room_d", String(requestJson.room_depth_m));
    formData.append("theme", requestJson.theme);
    formData.append("brand", requestJson.brand);
    formData.append("furniture_types", requestJson.furniture_types.join(","));

    setIsSubmitting(true);
    setLoadingStepIndex(0);
    setStatus({ message: T.processing, type: "" });

    window.setTimeout(() => {
      previewPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);

    try {
      const response = await fetch(
        "https://gong-gan.koreacentral.cloudapp.azure.com/api/style-room",
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(`${T.serverError} ${response.status}: ${message}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const responseData = contentType.includes("application/json")
        ? await response.json()
        : await response.text();
      const resultSrc = parseResult(responseData);
      const reasonText = parseReason(responseData);
      const selectedFurnitures = parseSelectedFurnitures(responseData);
      const sceneData = parseScene(responseData);

      setResultImageUrl(resultSrc);
      setResultReason(reasonText);
      setResultFurnitures(selectedFurnitures);
      setResultScene(sceneData);
      setIsRoomViewOpen(false);
      setIsResultExpanded(false);
      setStatus({ message: T.done, type: "success" });
    } catch (error) {
      console.error(error);
      setStatus({ message: `${T.failed}: ${error.message}`, type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isAppLoading) {
    return <SplashScreen onReady={() => setIsSplashReady(true)} />;
  }

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow brand-eyebrow">
            <img
              className="eyebrow-logo"
              src="/assets/holmes-logo-v2.png"
              alt="채워줘 홈즈 로고"
            />
            <span>채워줘, 홈즈!</span>
          </p>
        </div>
      </section>

      <section className="layout">
        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="section-title">
            <h2>{T.inputInfo}</h2>
            <p>{T.inputHelp}</p>
          </div>

          <div className="field">
            <span>{T.roomPhoto}</span>
            <input
              id="room-image-upload"
              className="file-input"
              type="file"
              accept="image/*"
              required
              onChange={(event) => {
                handleStopSpeak(false);
                setRoomImage(event.target.files?.[0] || null);
                setResultImageUrl("");
                setResultReason("");
                setResultFurnitures([]);
                setResultScene(null);
                setIsRoomViewOpen(false);
                setIsResultExpanded(false);
              }}
            />
            <label className="upload-button" htmlFor="room-image-upload">
              <span className="upload-icon">+</span>
              <span>
                {roomImage
                  ? roomImage.name
                  : "\ube48\ubc29 \uc0ac\uc9c4 \uc5c5\ub85c\ub4dc"}
              </span>
            </label>
          </div>

          <div className="grid-2">
            <label className="field">
              <span>{T.roomWidth}</span>
              <input
                type="number"
                min="0.1"
                step="0.01"
                placeholder="3.6"
                value={roomWidthM}
                onChange={(event) => setRoomWidthM(event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>{T.roomDepth}</span>
              <input
                type="number"
                min="0.1"
                step="0.01"
                placeholder="4.2"
                value={roomDepthM}
                onChange={(event) => setRoomDepthM(event.target.value)}
                required
              />
            </label>
          </div>

          <div className="grid-2 option-grid custom">
            <fieldset className="field-group">
              <legend>{T.brand}</legend>
              <div className="radio-row">
                <label className="choice">
                  <input
                    type="radio"
                    name="brand"
                    value="hanssem"
                    checked={brand === "hanssem"}
                    onChange={() => setBrand("hanssem")}
                  />
                  <span>{T.hanssem}</span>
                </label>
                <label className="choice">
                  <input
                    type="radio"
                    name="brand"
                    value="dongsuh"
                    checked={brand === "dongsuh"}
                    onChange={() => setBrand("dongsuh")}
                  />
                  <span>{T.dongsuh}</span>
                </label>
              </div>
            </fieldset>

            <fieldset className="field-group">
              <legend>{T.theme}</legend>
              <div className="radio-row">
                <label className="choice">
                  <input
                    type="radio"
                    name="theme"
                    value="white"
                    checked={theme === "white"}
                    onChange={() => setTheme("white")}
                  />
                  <span>{T.white}</span>
                </label>
                <label className="choice">
                  <input
                    type="radio"
                    name="theme"
                    value="wood"
                    checked={theme === "wood"}
                    onChange={() => setTheme("wood")}
                  />
                  <span>{T.wood}</span>
                </label>
              </div>
            </fieldset>
          </div>

          <fieldset className="field-group">
            <legend>{T.furnitureSelect}</legend>
            <p className="hint">
              {T.selectedPrefix} {selectedFurnitureCount}
              {T.selectedSuffix}
            </p>

            <div className="furniture-list">
              {FURNITURE_OPTIONS.map((item) => (
                <div className="furniture-item" key={item.key}>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </div>
                  <div className="radio-row compact">
                    <label>
                      <input
                        type="radio"
                        name={item.key}
                        checked={selections[item.key] === true}
                        onChange={() =>
                          updateFurnitureSelection(item.key, true)
                        }
                      />
                      {T.use}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={item.key}
                        checked={selections[item.key] === false}
                        onChange={() =>
                          updateFurnitureSelection(item.key, false)
                        }
                      />
                      {T.exclude}
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          <button
            className="primary-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? T.submitting : T.submit}
          </button>

          {status.message ? (
            <p className={`status ${status.type}`} role="status">
              {status.message}
            </p>
          ) : null}
        </form>

        <aside className="card preview-card" ref={previewPanelRef}>
          <div className="section-title">
            <h2 className="preview-title">{T.previewTitle}</h2>
          </div>

          <div className={`preview-box ${previewUrl ? "has-image" : ""}`}>
            {previewUrl ? <img src={previewUrl} alt={T.previewAlt} /> : null}
            <span>{T.previewEmpty}</span>
          </div>

          <div className="result-box">
            <div className="result-header">
              <h3 className="preview-title">{T.resultTitle}</h3>
              {resultImageUrl ? (
                <div className="result-actions">
                  {resultScene ? (
                    <button
                      className="view-3d-button"
                      type="button"
                      onClick={() => setIsRoomViewOpen((prev) => !prev)}
                      aria-pressed={isRoomViewOpen}
                    >
                      {isRoomViewOpen ? "2D 보기" : "3D 보기"}
                    </button>
                  ) : null}
                  <button
                    className="view-large-button"
                    type="button"
                    onClick={() => setIsResultExpanded(true)}
                    aria-pressed={isResultExpanded}
                  >
                    크게 보기
                  </button>
                  <button
                    className="download-button"
                    type="button"
                    onClick={handleDownloadImage}
                  >
                    다운로드
                  </button>
                </div>
              ) : null}
            </div>
            <div
              className={`preview-box result-preview ${resultImageUrl ? "has-image" : ""} ${resultImageUrl && !isRoomViewOpen ? "is-clickable" : ""} ${isRoomViewOpen ? "is-3d-view" : ""} ${isSubmitting ? "is-loading" : ""}`}
              role={resultImageUrl && !isRoomViewOpen ? "button" : undefined}
              tabIndex={resultImageUrl && !isRoomViewOpen ? 0 : undefined}
              title={
                resultImageUrl && !isRoomViewOpen
                  ? "이미지를 크게 보기"
                  : undefined
              }
              onClick={() => {
                if (resultImageUrl && !isRoomViewOpen)
                  setIsResultExpanded(true);
              }}
              onKeyDown={(event) => {
                if (!resultImageUrl || isRoomViewOpen) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setIsResultExpanded(true);
                }
              }}
            >
              {isRoomViewOpen && resultScene ? (
                <RoomView scene={resultScene} />
              ) : resultImageUrl ? (
                <img src={resultImageUrl} alt={T.resultAlt} />
              ) : null}
              {isSubmitting ? (
                <div
                  className="loading-overlay"
                  role="status"
                  aria-live="polite"
                >
                  <div className="loading-spinner" aria-hidden="true" />
                  <strong>합성 준비 중</strong>
                  <p>{loadingMessage}</p>
                </div>
              ) : null}
              <span>{T.resultEmpty}</span>
            </div>

            {resultFurnitures.length > 0 ? (
              <div className="furniture-result-box">
                <h4>사용된 가구</h4>
                <div className="furniture-result-list">
                  {resultFurnitures.map((item) => (
                    <article className="furniture-result-item" key={item.id}>
                      <div className="furniture-result-main">
                        {item.imageUrl ? (
                          <img
                            className="furniture-result-thumb"
                            src={item.imageUrl}
                            alt=""
                            loading="lazy"
                          />
                        ) : null}
                        <div className="furniture-result-info">
                          <strong>{item.name}</strong>
                          <span>{formatPrice(item.price)}</span>
                        </div>
                      </div>
                      {item.productUrl ? (
                        <a
                          href={item.productUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          상품 보기
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {resultReason ? (
              <div className="reason-box">
                <div className="reason-header">
                  <h4>{T.placementReason}</h4>
                  <div className="tts-actions">
                    <button
                      type="button"
                      className="tts-button"
                      onClick={handleSpeakReason}
                      disabled={isTtsLoading || isTtsPlaying || !resultReason}
                    >
                      {isTtsLoading
                        ? "음성 생성 중..."
                        : isTtsPlaying
                          ? "재생 중..."
                          : "🔊 읽어주기"}
                    </button>
                    <button
                      type="button"
                      className="tts-button secondary"
                      onClick={() => handleStopSpeak(true)}
                      disabled={!isTtsLoading && !isTtsPlaying}
                    >
                      ⏹ 정지
                    </button>
                  </div>
                </div>
                <p>{resultReason}</p>
              </div>
            ) : null}
          </div>
        </aside>
      </section>

      {isResultExpanded && resultImageUrl ? (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="합성 결과 크게 보기"
          onClick={() => setIsResultExpanded(false)}
        >
          <button
            className="image-lightbox-close"
            type="button"
            aria-label="크게 보기 닫기"
            onClick={(event) => {
              event.stopPropagation();
              setIsResultExpanded(false);
            }}
          >
            ×
          </button>
          <img
            src={resultImageUrl}
            alt={T.resultAlt}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </main>
  );
}
