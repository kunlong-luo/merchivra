package org.merchivra.erp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.merchivra.erp.purchasing.EvidenceScannerProperties;

@SpringBootApplication
@EnableConfigurationProperties(EvidenceScannerProperties.class)
public class MerchivraApplication {

    public static void main(String[] args) {
        if (args.length > 0 && "reset-password".equals(args[0])) {
            System.exit(org.merchivra.erp.security.PasswordRecoveryCommand.run(args));
            return;
        }
        SpringApplication.run(MerchivraApplication.class, args);
    }
}
