package io.github.xdpsx.bbse.product;

import static org.hamcrest.Matchers.endsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Starts the application with an empty catalog and has short ways to call its API. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
abstract class ApiTestSupport {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected JdbcTemplate jdbc;

    @BeforeEach
    void clearCatalog() {
        jdbc.execute("TRUNCATE product, category, brand CASCADE");
    }

    protected long createProduct(String name, String slug) throws Exception {
        ResultActions result = postJson(
                "/backoffice/products", "{\"name\":\"%s\",\"slug\":\"%s\"}".formatted(name, slug));
        String body = result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(body, "$.id");
        result.andExpect(header().string("Location", endsWith("/backoffice/products/" + id)));
        return id;
    }

    protected List<Integer> addOptionGroup(long productId, String name, String... options) throws Exception {
        String body = postJson("/backoffice/products/" + productId + "/option-groups",
                "{\"name\":\"%s\",\"options\":[\"%s\"]}".formatted(name, String.join("\",\"", options)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.options[*].id");
    }

    protected ResultActions addVariants(long productId, String... variants) throws Exception {
        return postJson("/backoffice/products/" + productId + "/variants",
                "{\"variants\":[%s]}".formatted(String.join(",", variants)));
    }

    protected static String variant(String sku, long priceVnd, Integer... optionIds) {
        return "{\"sku\":\"%s\",\"priceVnd\":%d,\"optionIds\":%s}".formatted(sku, priceVnd, List.of(optionIds));
    }

    protected static List<Integer> runTogether(Callable<Integer> one, Callable<Integer> two) throws Exception {
        try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
            Future<Integer> first = executor.submit(one);
            Future<Integer> second = executor.submit(two);
            return List.of(first.get(), second.get());
        }
    }

    protected ResultActions putJson(String path, String body) throws Exception {
        return mockMvc.perform(put(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    /** Sends a form that was opened just now. */
    protected ResultActions edit(String path, String body) throws Exception {
        String current = mockMvc.perform(get(path)).andReturn().getResponse().getContentAsString();
        return editFrom(JsonPath.read(current, "$.version"), path, body);
    }

    /** Sends a form that was opened when the data had this version. */
    protected ResultActions editFrom(int version, String path, String body) throws Exception {
        return putJson(path, "{\"version\":" + version + "," + body.substring(1));
    }

    protected ResultActions postJson(String path, String body) throws Exception {
        return mockMvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    protected ResultActions deletePath(String path) throws Exception {
        return mockMvc.perform(delete(path));
    }

    /** For categories and brands. The fields after the name are JSON, for example {@code ,"parentId":1}. */
    protected long create(String path, String name, String moreFields) throws Exception {
        String body = postJson(path, "{\"name\":\"%s\",\"slug\":\"%s\"%s}"
                .formatted(name, name.toLowerCase(Locale.ROOT), moreFields))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.<Integer>read(body, "$.id");
    }
}
