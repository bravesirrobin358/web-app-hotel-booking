package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class NumeroTelephone {
    @Column
    private long numeroTelephone;
}
