package com.sarvicollection.sarvicollection.Models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pos_bills", indexes = {
        @Index(name = "idx_bill_created_at", columnList = "createdAt")
})
@Data
public class Bill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String billNumber;

    private String customerName;

    private String customerPhone;

    private double subtotal;

    private double discountAmount;

    private double gstPercent;

    private double gstAmount;

    private double grandTotal;

    private double estimatedProfit;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    @OneToMany(mappedBy = "bill", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<BillItem> items = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    public enum PaymentMethod {
        CASH, UPI, CARD
    }
}

