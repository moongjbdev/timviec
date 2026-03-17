package com.khanhminhbui.jobify.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

public final class SlugUtils {

    private static final Pattern DIACRITICS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9\\s-]");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");
    private static final Pattern MULTIPLE_HYPHENS = Pattern.compile("-+");

    private SlugUtils() {
        // Utility class, không cho tạo instance
    }

    /**
     * Tạo slug từ text (không có random suffix)
     * VD: "Công ty ABC" → "cong-ty-abc"
     */
    public static String toSlug(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }

        String normalized = Normalizer.normalize(text, Normalizer.Form.NFD);
        return DIACRITICS.matcher(normalized)
                .replaceAll("")
                .toLowerCase(Locale.ROOT)
                .transform(s -> NON_ALPHANUMERIC.matcher(s).replaceAll(""))
                .transform(s -> WHITESPACE.matcher(s).replaceAll("-"))
                .transform(s -> MULTIPLE_HYPHENS.matcher(s).replaceAll("-"))
                .replaceAll("^-|-$", "");
    }

    /**
     * Tạo slug với random suffix để đảm bảo unique
     * VD: "Công ty ABC" → "cong-ty-abc-a1b2c3d4"
     */
    public static String toUniqueSlug(String text) {
        String baseSlug = toSlug(text);
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        return baseSlug.isEmpty() ? suffix : baseSlug + "-" + suffix;
    }

    /**
     * Tạo slug với custom suffix
     * VD: "Công ty ABC", "12345" → "cong-ty-abc-12345"
     */
    public static String toSlugWithSuffix(String text, String suffix) {
        String baseSlug = toSlug(text);
        return baseSlug.isEmpty() ? suffix : baseSlug + "-" + suffix;
    }
}