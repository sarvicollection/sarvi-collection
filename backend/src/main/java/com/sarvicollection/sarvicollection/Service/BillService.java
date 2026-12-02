package com.sarvicollection.sarvicollection.Service;

import com.sarvicollection.sarvicollection.Dto.BillDto;
import com.sarvicollection.sarvicollection.Dto.BillRequest;
import com.sarvicollection.sarvicollection.Exception.BadRequestException;
import com.sarvicollection.sarvicollection.Exception.ResourceNotFoundException;
import com.sarvicollection.sarvicollection.Models.Bill;
import com.sarvicollection.sarvicollection.Models.BillItem;
import com.sarvicollection.sarvicollection.Models.ProductVariant;
import com.sarvicollection.sarvicollection.Models.Productbase;
import com.sarvicollection.sarvicollection.Repository.BillRepository;
import com.sarvicollection.sarvicollection.Repository.ProductVariantRepository;
import com.sarvicollection.sarvicollection.Repository.Productlist;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BillService {

    private final BillRepository billRepository;
    private final Productlist productlist;
    private final ProductVariantRepository variantRepository;
    private final CacheInvalidationService cacheInvalidationService;

    @Transactional
    public BillDto createBill(BillRequest request) {
        Bill bill = new Bill();
        bill.setBillNumber(generateNextBillNumber());
        applyBillRequest(bill, request);

        BillDto dto = toDto(billRepository.save(bill));
        cacheInvalidationService.markChangedAfterCommit("products");
        return dto;
    }

    private String generateNextBillNumber() {
        String prefix = "SC-" + LocalDate.now().format(DateTimeFormatter.ofPattern("ddMMyy"));
        int nextSeq = billRepository.findTopByBillNumberStartingWithOrderByBillNumberDesc(prefix)
                .map(Bill::getBillNumber)
                .map(num -> {
                    try {
                        return Integer.parseInt(num.substring(prefix.length())) + 1;
                    } catch (NumberFormatException | IndexOutOfBoundsException e) {
                        return 1;
                    }
                })
                .orElse(1);
        return prefix + String.format("%03d", nextSeq);
    }

    @Transactional
    public BillDto updateBill(Long id, BillRequest request) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));

        restoreStock(bill);
        bill.getItems().clear();
        billRepository.flush();

        applyBillRequest(bill, request);

        BillDto dto = toDto(billRepository.save(bill));
        cacheInvalidationService.markChangedAfterCommit("products");
        return dto;
    }

    @Transactional
    public void deleteBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));

        restoreStock(bill);
        billRepository.delete(bill);
        cacheInvalidationService.markChangedAfterCommit("products");
    }

    private void restoreStock(Bill bill) {
        if (bill.getItems() == null) return;
        for (BillItem item : bill.getItems()) {
            Productbase product = item.getProduct();
            if (product == null) continue;

            if (product.getVariants() != null && !product.getVariants().isEmpty()) {
                ProductVariant variant = findMatchingVariant(product, item.getSize(), item.getColour());
                if (variant != null) {
                    int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                    variant.setStockQuantity(available + item.getQuantity());
                    variantRepository.save(variant);

                    int newTotal = product.getVariants().stream()
                            .mapToInt(v -> v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                            .sum();
                    product.setStockQuantity(newTotal);
                    productlist.save(product);
                }
            } else {
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                product.setStockQuantity(available + item.getQuantity());
                productlist.save(product);
            }
        }
    }

    private void applyBillRequest(Bill bill, BillRequest request) {
        bill.setCustomerName(request.getCustomerName() != null && !request.getCustomerName().isBlank()
                ? request.getCustomerName().trim() : "Walk-in Customer");
        bill.setCustomerPhone(request.getCustomerPhone());

        Bill.PaymentMethod pm = Bill.PaymentMethod.CASH;
        if (request.getPaymentMethod() != null) {
            try {
                pm = Bill.PaymentMethod.valueOf(request.getPaymentMethod().trim().toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }
        bill.setPaymentMethod(pm);

        double subtotal = 0.0;
        double productDiscountTotal = 0.0;
        double totalCost = 0.0;

        for (BillRequest.BillItemInput itemInput : request.getItems()) {
            Productbase product = productlist.findById(itemInput.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemInput.getProductId()));

            if (product.getVariants() != null && !product.getVariants().isEmpty()) {
                ProductVariant variant = findMatchingVariant(product, itemInput.getSize(), itemInput.getColour());
                if (variant == null) {
                    throw new BadRequestException("Variant not found for " + product.getName());
                }
                int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                if (available < itemInput.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for " + product.getName() +
                            " (" + variant.getSize() + " / " + variant.getColour() + "). Available: " + available);
                }
                variant.setStockQuantity(available - itemInput.getQuantity());
                variantRepository.save(variant);

                int newTotal = product.getVariants().stream()
                        .mapToInt(v -> v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                        .sum();
                product.setStockQuantity(newTotal);
                productlist.save(product);
            } else {
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                if (available < itemInput.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for " + product.getName() + ". Available: " + available);
                }
                product.setStockQuantity(available - itemInput.getQuantity());
                productlist.save(product);
            }

            double unitPrice = product.getPrice();
            double unitDiscount = (product.getDiscountPrice() != null && product.getDiscountPrice() > 0)
                    ? Math.min(unitPrice, product.getDiscountPrice())
                    : 0.0;
            double purchasePrice = product.getPurchasePrice() != null ? product.getPurchasePrice() : 0.0;
            double lineTotal = unitPrice * itemInput.getQuantity();
            subtotal += lineTotal;
            productDiscountTotal += (unitDiscount * itemInput.getQuantity());
            totalCost += (purchasePrice * itemInput.getQuantity());

            BillItem billItem = new BillItem();
            billItem.setBill(bill);
            billItem.setProduct(product);
            billItem.setProductName(product.getName());
            billItem.setBarcode(product.getBarcode());
            billItem.setSize(itemInput.getSize());
            billItem.setColour(itemInput.getColour());
            billItem.setQuantity(itemInput.getQuantity());
            billItem.setPurchasePrice(purchasePrice);
            billItem.setUnitPrice(unitPrice);
            billItem.setLineTotal(lineTotal);
            bill.getItems().add(billItem);
        }

        double discount = Math.max(0.0, Math.min(subtotal, productDiscountTotal + Math.max(0.0, request.getDiscountAmount())));
        double taxable = subtotal - discount;
        double gstPercent = Math.max(0.0, request.getGstPercent());
        double gstAmount = taxable * (gstPercent / 100.0);
        double grandTotal = taxable + gstAmount;
        double profit = Math.max(0.0, taxable - totalCost);

        bill.setSubtotal(subtotal);
        bill.setDiscountAmount(discount);
        bill.setGstPercent(gstPercent);
        bill.setGstAmount(gstAmount);
        bill.setGrandTotal(grandTotal);
        bill.setEstimatedProfit(profit);
    }

    @Transactional(readOnly = true)
    public List<BillDto> getAllBills(String search, String date) {
        List<Bill> bills = billRepository.findAllByOrderByCreatedAtDesc();
        return bills.stream()
                .filter(b -> {
                    if (search != null && !search.isBlank()) {
                        String q = search.trim().toLowerCase();
                        boolean matchNumber = b.getBillNumber() != null && b.getBillNumber().toLowerCase().contains(q);
                        boolean matchCustomer = b.getCustomerName() != null && b.getCustomerName().toLowerCase().contains(q);
                        if (!matchNumber && !matchCustomer) return false;
                    }
                    if (date != null && !date.isBlank() && b.getCreatedAt() != null) {
                        LocalDate target = LocalDate.parse(date.trim());
                        if (!b.getCreatedAt().toLocalDate().equals(target)) return false;
                    }
                    return true;
                })
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public BillDto getBillById(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));
        return toDto(bill);
    }

    private ProductVariant findMatchingVariant(Productbase product, String size, String colour) {
        if ((size == null || size.isBlank()) && (colour == null || colour.isBlank())) {
            return product.getVariants().get(0);
        }
        return product.getVariants().stream()
                .filter(v -> matches(v.getSize(), size) && matches(v.getColour(), colour))
                .findFirst()
                .orElse(null);
    }

    private boolean matches(String a, String b) {
        String s1 = a == null ? "" : a.trim();
        String s2 = b == null ? "" : b.trim();
        return s1.equalsIgnoreCase(s2);
    }

    private BillDto toDto(Bill bill) {
        BillDto dto = new BillDto();
        dto.setId(bill.getId());
        dto.setBillNumber(bill.getBillNumber());
        dto.setCustomerName(bill.getCustomerName());
        dto.setCustomerPhone(bill.getCustomerPhone());
        dto.setSubtotal(bill.getSubtotal());
        dto.setDiscountAmount(bill.getDiscountAmount());
        dto.setGstPercent(bill.getGstPercent());
        dto.setGstAmount(bill.getGstAmount());
        dto.setGrandTotal(bill.getGrandTotal());
        dto.setEstimatedProfit(bill.getEstimatedProfit());
        dto.setPaymentMethod(bill.getPaymentMethod().name());
        dto.setCreatedAt(bill.getCreatedAt());
        if (bill.getItems() != null) {
            dto.setItems(bill.getItems().stream().map(item -> {
                BillDto.BillItemDto i = new BillDto.BillItemDto();
                i.setId(item.getId());
                i.setProductId(item.getProduct() != null ? item.getProduct().getId() : null);
                i.setProductName(item.getProductName());
                i.setBarcode(item.getBarcode());
                i.setSize(item.getSize());
                i.setColour(item.getColour());
                i.setQuantity(item.getQuantity());
                i.setUnitPrice(item.getUnitPrice());
                i.setLineTotal(item.getLineTotal());
                return i;
            }).toList());
        }
        return dto;
    }
}

