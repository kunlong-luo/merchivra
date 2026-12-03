package org.merchivra.erp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.merchivra.erp.purchasing.EvidenceScannerProperties;

@SpringBootApplication
@EnableConfigurationProperties(EvidenceScannerProperties.class)
public class MerchivraApplication {

    public static void main(String[] args) {
        SpringApplication.run(MerchivraApplication.class, args);
    }
}
