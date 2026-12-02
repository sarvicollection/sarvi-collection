package com.sarvicollection.sarvicollection.Models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "shop_settings")
@Data
public class ShopSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String shopName = "SARVI COLLECTION";

    @Column(length = 500)
    private String shopAddress = "Main Road, Fashion Street, Bengaluru";

    private String mobileNumber = "+91 98765 43210";

    @Column(length = 500)
    private String invoiceFooter = "Thank you for shopping at SARVI COLLECTION! Exchange within 7 days with original bill.";

    private String paperSize = "80mm";

    private String billWidth = "80mm";

    private Integer fontSize = 12;

    @Column(length = 1000)
    private String heroImageUrl;

    @Lob
    private byte[] heroImageData;

    private String heroImageContentType;

    @Column(length = 1000)
    private String promoImageUrl;

    @Lob
    private byte[] promoImageData;

    private String promoImageContentType;

    @JsonIgnore
    private String privacyPin = "1234";

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}

