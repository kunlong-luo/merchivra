package org.merchivra.erp.purchasing;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

import static org.junit.jupiter.api.Assertions.*;

class EvidenceScannerPropertiesTest {
    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(EvidenceScannerProperties.class)
    static class BindingConfig {}

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(BindingConfig.class);

    @Test void disabledScannerDefaultsAndExplicitInternalEndpointBind() {
        runner.run(ctx -> {
            assertNull(ctx.getStartupFailure());
            var p = ctx.getBean(EvidenceScannerProperties.class);
            assertFalse(p.avRequired());
            assertEquals(3310, p.avPort());
        });
        runner.withPropertyValues("merchivra.evidence.av-required=true",
            "merchivra.evidence.av-host=clamd.internal", "merchivra.evidence.av-port=3311")
            .run(ctx -> {
                assertNull(ctx.getStartupFailure());
                var p = ctx.getBean(EvidenceScannerProperties.class);
                assertTrue(p.avRequired());
                assertEquals("clamd.internal", p.avHost());
                assertEquals(3311, p.avPort());
            });
    }

    @Test void requiredScannerCannotBindMissingHostOrInvalidPort() {
        runner.withPropertyValues("merchivra.evidence.av-required=true")
            .run(ctx -> assertNotNull(ctx.getStartupFailure()));
        for (String port : new String[]{"0", "65536"}) {
            runner.withPropertyValues("merchivra.evidence.av-required=true",
                "merchivra.evidence.av-host=clamd.internal", "merchivra.evidence.av-port=" + port)
                .run(ctx -> assertNotNull(ctx.getStartupFailure()));
        }
    }
}
