package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Embeddable
public class ChambreId {
    @Column(name = "numero")
    private int numero;
    @Column(name = "nomHotel")
    private String nomHotel;
}
