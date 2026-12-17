package com.ajavadinezhad.nulldelve;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** Strict, testable callback parser. PKCE verification remains in the game client. */
final class AuthCallback {
    static final String REDIRECT = "com.ajavadinezhad.nulldelve://auth/callback";
    static final String START = "https://appassets.androidplatform.net/assets/game/index.html";
    static String localUrl(String value) {
        if (value == null || value.length() > 8192) return null;
        try {
            URI uri = new URI(value);
            if (!"com.ajavadinezhad.nulldelve".equals(uri.getScheme()) || !"auth".equals(uri.getRawAuthority())
                    || !"/callback".equals(uri.getRawPath()) || uri.getRawFragment() != null
                    || uri.getRawQuery() == null) return null;
            Map<String, String> fields = new HashMap<>();
            for (String pair : uri.getRawQuery().split("&", -1)) {
                String[] parts = pair.split("=", 2);
                if (parts.length != 2) return null;
                String name = URLDecoder.decode(parts[0], StandardCharsets.UTF_8.name());
                String data = URLDecoder.decode(parts[1], StandardCharsets.UTF_8.name());
                if (!name.matches("code|error|error_code|error_description") || fields.put(name, data) != null) return null;
            }
            String code = fields.get("code"), error = fields.get("error");
            if (code != null) {
                if (error != null || !code.matches("[A-Za-z0-9._~-]{1,4096}")) return null;
                return START + "?code=" + code;
            }
            // Do not reflect provider error descriptions or untrusted HTML into the game.
            return error != null && !error.isEmpty() ? START + "?error=access_denied" : null;
        } catch (Exception ignored) { return null; }
    }
}
