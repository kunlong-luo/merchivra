package org.merchivra.erp.purchasing;

import jakarta.validation.constraints.AssertTrue;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

/** Existing ClamAV inputs; no new keys or scanner network behavior. */
@ConfigurationProperties(prefix = "merchivra.evidence")
@Validated
public record EvidenceScannerProperties(
    @DefaultValue("false") boolean avRequired,
    String avHost,
    @DefaultValue("3310") int avPort
) {
    @AssertTrue(message = "Required private proof scanner needs an internal host and valid port")
    public boolean isRequiredScannerConfigured() {
        return !avRequired || (avHost != null && !avHost.isBlank()
            && avPort >= 1 && avPort <= 65535);
    }
}
