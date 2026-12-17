/** Native callbacks return a PKCE code, never a token or a client secret. */
export const ANDROID_AUTH_REDIRECT='com.ajavadinezhad.nulldelve://auth/callback';
export function googleSignInRedirect({location=globalThis.location,native=globalThis.NulldelveAuth}={}){
 if(location?.origin==='https://appassets.androidplatform.net'&&location.pathname==='/assets/game/index.html'&&native?.redirectUri?.()===ANDROID_AUTH_REDIRECT)return ANDROID_AUTH_REDIRECT;
 return location.origin+location.pathname;
}
