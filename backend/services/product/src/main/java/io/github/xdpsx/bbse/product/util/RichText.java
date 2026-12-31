package io.github.xdpsx.bbse.product.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document.OutputSettings;
import org.jsoup.safety.Safelist;

/** HTML from the admin's text editor. The storefront shows it as it is, so scripts must never be stored. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class RichText {

    private static final Safelist ALLOWED = new Safelist()
            .addTags("h1", "h2", "h3", "h4", "h5", "h6")
            .addTags("p", "br", "hr", "strong", "em", "u", "s", "ul", "ol", "li", "blockquote", "a")
            .addAttributes("a", "href")
            .addAttributes("ol", "start")
            .addProtocols("a", "href", "http", "https", "mailto")
            .addEnforcedAttribute("a", "rel", "noopener noreferrer nofollow");

    /** Keeps only the formatting the editor offers. Returns null when no text is left. */
    public static String clean(String html) {
        if (html == null) {
            return null;
        }
        String cleaned = Jsoup.clean(html, "", ALLOWED, new OutputSettings().prettyPrint(false));
        return Jsoup.parseBodyFragment(cleaned).text().isBlank() ? null : cleaned.strip();
    }
}
