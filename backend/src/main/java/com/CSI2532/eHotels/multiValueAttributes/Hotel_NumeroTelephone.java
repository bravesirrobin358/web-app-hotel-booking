package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Hotel_NumeroTelephone {
    @Column
    private String nomHotel;
    @Id
    @Column
    private long numeroTelephone;
}
