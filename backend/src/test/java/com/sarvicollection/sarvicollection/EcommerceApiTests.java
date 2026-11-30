package com.sarvicollection.sarvicollection;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EcommerceApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void guestCanBrowseSeededCategoriesWithoutLogin() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))))
                .andExpect(jsonPath("$[0].subcategories", not(empty())));
    }

    @Test
    void guestCannotAccessAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard/stats"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"UnauthorizedCat\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminAndGuestEndToEndFlow() throws Exception {
        // 1. Admin login
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"Admin@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andReturn();

        String loginJson = loginResult.getResponse().getContentAsString();
        String token = extractJsonString(loginJson, "token");

        // 2. Admin creates dynamic category
        MvcResult catResult = mockMvc.perform(post("/api/admin/categories")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Outerwear\",\"description\":\"Jackets and coats\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("outerwear"))
                .andReturn();

        Long catId = extractJsonLong(catResult.getResponse().getContentAsString(), "id");

        // 3. Admin creates dynamic subcategory
        MvcResult subResult = mockMvc.perform(post("/api/admin/subcategories")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Denim Jackets\",\"categoryId\":" + catId + "}"))
                .andExpect(status().isCreated())
                .andReturn();

        Long subId = extractJsonLong(subResult.getResponse().getContentAsString(), "id");

        // 4. Admin creates product with images and variants
        String productPayload = """
                {
                  "name": "Selvedge Denim Jacket",
                  "brand": "SARVI Studio",
                  "description": "14oz Japanese selvedge denim.",
                  "categoryId": %d,
                  "subcategoryId": %d,
                  "price": 3499,
                  "discountPrice": 2999,
                  "active": true,
                  "images": [
                    {"imageUrl": "https://example.com/jacket1.jpg", "primaryImage": true, "displayOrder": 0}
                  ],
                  "variants": [
                    {"size": "M", "colour": "Indigo", "stockQuantity": 5, "sku": "SDJ-M-IND"},
                    {"size": "L", "colour": "Indigo", "stockQuantity": 3, "sku": "SDJ-L-IND"}
                  ]
                }
                """.formatted(catId, subId);

        MvcResult prodResult = mockMvc.perform(post("/api/admin/products")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockQuantity").value(8))
                .andReturn();

        Long productId = extractJsonLong(prodResult.getResponse().getContentAsString(), "id");

        // 5. Guest searches and filters by size & price
        mockMvc.perform(get("/api/products")
                        .param("search", "Selvedge")
                        .param("size", "M")
                        .param("minPrice", "2000")
                        .param("maxPrice", "3500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Selvedge Denim Jacket"));

        // 6. Guest places order (decrements M stock from 5 -> 3)
        String orderPayload = """
                {
                  "customerName": "Aarav Sharma",
                  "customerEmail": "aarav@example.com",
                  "customerPhone": "9876543210",
                  "shippingAddress": "12 MG Road",
                  "city": "Bengaluru",
                  "state": "Karnataka",
                  "postalCode": "560001",
                  "paymentMethod": "COD",
                  "items": [
                    {"productId": %d, "size": "M", "colour": "Indigo", "quantity": 2}
                  ]
                }
                """.formatted(productId);

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(5998.0))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 7. Verify stock decremented from 8 -> 6
        mockMvc.perform(get("/api/products/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(6));

        // 8. Admin checks dashboard stats
        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(1));

        // 9. Admin creates POS Bill & verifies stock & sales stats update
        String billPayload = """
                {
                  "customerName": "Walk-in Guest",
                  "discountAmount": 100,
                  "gstPercent": 5,
                  "paymentMethod": "UPI",
                  "items": [
                    {"productId": %d, "size": "L", "colour": "Indigo", "quantity": 1}
                  ]
                }
                """.formatted(productId);

        mockMvc.perform(post("/api/admin/bills")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(billPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.billNumber", startsWith("INV-")))
                .andExpect(jsonPath("$.paymentMethod").value("UPI"));

        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBills").value(1));

        // 10. Collections & Settings endpoints
        mockMvc.perform(get("/api/collections"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))));

        mockMvc.perform(get("/api/admin/settings")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.shopName").value("SARVI COLLECTION"));

        // 11. Test 3 & 4: Admin updates product price -> DB updated & cache invalidated -> guest sees new price
        String updatePayload = """
                {
                  "name": "Selvedge Denim Jacket",
                  "brand": "SARVI Studio",
                  "description": "14oz Japanese selvedge denim.",
                  "categoryId": %d,
                  "subcategoryId": %d,
                  "price": 3999,
                  "discountPrice": 3299,
                  "active": true
                }
                """.formatted(catId, subId);

        mockMvc.perform(put("/api/admin/products/" + productId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(3999.0))
                .andExpect(jsonPath("$.discountPrice").value(3299.0));

        mockMvc.perform(get("/api/products/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(3999.0));

        // 12. Test 5: Admin deletes product -> removed from DB & cache invalidated -> guest gets 404
        mockMvc.perform(delete("/api/admin/products/" + productId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/products/" + productId))
                .andExpect(status().isNotFound());
    }

    private String extractJsonString(String json, String field) {
        String key = "\"" + field + "\":\"";
        int start = json.indexOf(key) + key.length();
        int end = json.indexOf("\"", start);
        return json.substring(start, end);
    }

    private Long extractJsonLong(String json, String field) {
        String key = "\"" + field + "\":";
        int start = json.indexOf(key) + key.length();
        int end = start;
        while (end < json.length() && Character.isDigit(json.charAt(end))) {
            end++;
        }
        return Long.parseLong(json.substring(start, end));
    }
}

