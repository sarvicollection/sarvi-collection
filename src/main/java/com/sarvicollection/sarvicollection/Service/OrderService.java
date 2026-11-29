package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.OrderDto;
import com.sarvicollection.sarvicollection.Dto.OrderRequest;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.*;
import com.sarvicollection.sarvicollection.Repository.CustomerOrderRepository;
import com.sarvicollection.sarvicollection.Repository.ProductVariantRepository;
import com.sarvicollection.sarvicollection.Repository.Productlist;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final Productlist productlist;
    private final ProductVariantRepository variantRepository;
    private final CacheInvalidationService cacheInvalidationService;

    @Transactional
    public OrderDto placeOrder(OrderRequest request) {
        CustomerOrder order = new CustomerOrder();
        order.setOrderNumber("SC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setCustomerName(request.getCustomerName().trim());
        order.setCustomerEmail(request.getCustomerEmail().trim());
        order.setCustomerPhone(request.getCustomerPhone().trim());
        order.setShippingAddress(request.getShippingAddress().trim());
        order.setCity(request.getCity().trim());
        order.setState(request.getState());
        order.setPostalCode(request.getPostalCode().trim());
        order.setCountry(request.getCountry() != null ? request.getCountry().trim() : "India");
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "COD");
        order.setNotes(request.getNotes());
        order.setStatus(CustomerOrder.OrderStatus.PENDING);

        double total = 0;

        for (OrderRequest.OrderItemInput itemInput : request.getItems()) {
            Productbase product = productlist.findById(itemInput.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemInput.getProductId()));

            if (!product.isActive()) {
                throw new BadRequestException("Product is no longer available: " + product.getName());
            }

            // Deduct stock from matching variant if variants exist, otherwise from product stock
            if (product.getVariants() != null && !product.getVariants().isEmpty()) {
                ProductVariant matchingVariant = product.getVariants().stream()
                        .filter(v -> matches(v.getSize(), itemInput.getSize()) && matches(v.getColour(), itemInput.getColour()))
                        .findFirst()
                        .orElseThrow(() -> new BadRequestException(
                                "Selected variant not found for " + product.getName() +
                                        " (size: " + itemInput.getSize() + ", colour: " + itemInput.getColour() + ")"));

                int available = matchingVariant.getStockQuantity() != null ? matchingVariant.getStockQuantity() : 0;
                if (available < itemInput.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for " + product.getName() +
                            " (" + itemInput.getSize() + " / " + itemInput.getColour() + "). Available: " + available);
                }
                matchingVariant.setStockQuantity(available - itemInput.getQuantity());
                variantRepository.save(matchingVariant);

                int newProductTotal = product.getVariants().stream()
                        .mapToInt(v -> v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                        .sum();
                product.setStockQuantity(newProductTotal);
                productlist.save(product);
            } else {
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                if (available < itemInput.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for " + product.getName() + ". Available: " + available);
                }
                product.setStockQuantity(available - itemInput.getQuantity());
                productlist.save(product);
            }

            double unitPrice = product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
            double lineTotal = unitPrice * itemInput.getQuantity();
            total += lineTotal;

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setSize(itemInput.getSize());
            orderItem.setColour(itemInput.getColour());
            orderItem.setQuantity(itemInput.getQuantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setLineTotal(lineTotal);
            order.getItems().add(orderItem);
        }

        order.setTotalAmount(total);
        OrderDto dto = toDto(orderRepository.save(order));
        cacheInvalidationService.markChangedAfterCommit("products");
        return dto;
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderByNumber(String orderNumber) {
        CustomerOrder order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return toDto(order);
    }

    @Transactional
    public OrderDto updateOrderStatus(Long id, CustomerOrder.OrderStatus status) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        order.setStatus(status);
        return toDto(orderRepository.save(order));
    }

    private boolean matches(String a, String b) {
        String s1 = a == null ? "" : a.trim();
        String s2 = b == null ? "" : b.trim();
        return s1.equalsIgnoreCase(s2);
    }

    private OrderDto toDto(CustomerOrder order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setCustomerName(order.getCustomerName());
        dto.setCustomerEmail(order.getCustomerEmail());
        dto.setCustomerPhone(order.getCustomerPhone());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setCity(order.getCity());
        dto.setState(order.getState());
        dto.setPostalCode(order.getPostalCode());
        dto.setCountry(order.getCountry());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setStatus(order.getStatus().name());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setNotes(order.getNotes());
        dto.setCreatedAt(order.getCreatedAt());

        if (order.getItems() != null) {
            dto.setItems(order.getItems().stream().map(item -> {
                OrderDto.OrderItemDto itemDto = new OrderDto.OrderItemDto();
                itemDto.setId(item.getId());
                itemDto.setProductId(item.getProduct() != null ? item.getProduct().getId() : null);
                itemDto.setProductName(item.getProductName());
                itemDto.setSize(item.getSize());
                itemDto.setColour(item.getColour());
                itemDto.setQuantity(item.getQuantity());
                itemDto.setUnitPrice(item.getUnitPrice());
                itemDto.setLineTotal(item.getLineTotal());
                return itemDto;
            }).toList());
        }
        return dto;
    }
}

