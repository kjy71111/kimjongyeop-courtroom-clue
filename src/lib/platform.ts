/** 안드로이드 앱(Capacitor) 안에서 실행 중인지 여부. 웹/PWA에서는 false. */
export function isNativeApp(): boolean {
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  try {
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}
