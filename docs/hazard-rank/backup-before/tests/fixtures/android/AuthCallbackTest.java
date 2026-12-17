package com.ajavadinezhad.nulldelve;
public final class AuthCallbackTest {
    private static void check(boolean value) { if (!value) throw new AssertionError(); }
    public static void main(String[] args) {
        check((AuthCallback.START+"?code=abc-123_xyz").equals(AuthCallback.localUrl(AuthCallback.REDIRECT+"?code=abc-123_xyz")));
        check((AuthCallback.START+"?error=access_denied").equals(AuthCallback.localUrl(AuthCallback.REDIRECT+"?error=access_denied&error_description=ignored")));
        for (String input : new String[]{"https://auth/callback?code=x", "com.ajavadinezhad.nulldelve://evil/callback?code=x", "com.ajavadinezhad.nulldelve://auth/callback/extra?code=x", AuthCallback.REDIRECT+"?code=x&code=y", AuthCallback.REDIRECT+"?code=x&access_token=secret", AuthCallback.REDIRECT+"?code=x#access_token=secret", AuthCallback.REDIRECT+"?code=javascript%3Aalert(1)", AuthCallback.REDIRECT+"?code=", AuthCallback.REDIRECT+"?code=x&error=no", AuthCallback.REDIRECT+"?code="+"x".repeat(4097)}) check(AuthCallback.localUrl(input)==null);
        check(AuthCallback.localUrl(null)==null);
        System.out.println("Native auth callback checks passed");
    }
}
