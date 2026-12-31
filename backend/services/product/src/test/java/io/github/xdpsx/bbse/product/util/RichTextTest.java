package io.github.xdpsx.bbse.product.util;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class RichTextTest {

    @ParameterizedTest
    @ValueSource(strings = {
        "<h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>",
        "<h2>Soft</h2><p>100% <strong>cotton</strong>, <em>thick</em></p>",
        "<ul><li><p>Red</p></li></ul><ol start=\"3\"><li><p>Blue</p></li></ol>",
        "<blockquote><p>a &lt; b &amp; c</p></blockquote><hr><p><u>x</u><s>y</s></p>"})
    void keepsEditorFormatting(String html) {
        assertThat(RichText.clean(html)).isEqualTo(html);
    }

    @Test
    void removesScripts() {
        assertThat(RichText.clean("<p onclick=\"x()\">Hi<script>x()</script><img src=x onerror=x()></p>"))
                .isEqualTo("<p>Hi</p>");
    }

    @Test
    void keepsOnlySafeLinks() {
        assertThat(RichText.clean("<a href=\"https://a.example\" onclick=\"x()\">a</a>"))
                .isEqualTo("<a href=\"https://a.example\" rel=\"noopener noreferrer nofollow\">a</a>");
        assertThat(RichText.clean("<a href=\"javascript:x()\">a</a>")).doesNotContain("href", "javascript");
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "  ", "<p></p>", "<p>&nbsp;</p><p><br></p>"})
    void treatsNoTextAsNoDescription(String html) {
        assertThat(RichText.clean(html)).isNull();
    }
}
