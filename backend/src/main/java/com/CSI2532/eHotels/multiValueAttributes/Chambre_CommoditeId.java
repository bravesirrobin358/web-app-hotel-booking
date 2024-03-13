package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Embeddable
public class Chambre_CommoditeId {
    @Column(name = "numero")
    private int numero;
    @Column(name = "nomHotel")
    private String nomHotel;
    @Column(name = "commodite")
    private String commodite;
}
