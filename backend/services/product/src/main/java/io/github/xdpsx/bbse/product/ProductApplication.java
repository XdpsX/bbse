package io.github.xdpsx.bbse.product;

import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProductApplication {

    public static void main(String[] args) {
        // The JDBC driver sends this zone to PostgreSQL, which rejects old names such as Asia/Saigon.
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
        SpringApplication.run(ProductApplication.class, args);
    }
}
