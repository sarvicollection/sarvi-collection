package com.sarvicollection.sarvicollection.Controller;

import com.sarvicollection.sarvicollection.Dto.OrderDto;
import com.sarvicollection.sarvicollection.Dto.OrderRequest;
import com.sarvicollection.sarvicollection.Models.CustomerOrder;
import com.sarvicollection.sarvicollection.Service.OrderService;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // Guest Checkout
    @PostMapping("/api/orders")
    public ResponseEntity<OrderDto> placeOrder(@Valid @RequestBody OrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(request));
    }

    @GetMapping("/api/orders/{orderNumber}")
    public ResponseEntity<OrderDto> getOrderByNumber(@PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.getOrderByNumber(orderNumber));
    }

    // Admin Order Management
    @GetMapping("/api/admin/orders")
    public ResponseEntity<List<OrderDto>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PatchMapping("/api/admin/orders/{id}/status")
    public ResponseEntity<OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request.getStatus()));
    }

    @Data
    public static class StatusUpdateRequest {
        private CustomerOrder.OrderStatus status;
    }
}

