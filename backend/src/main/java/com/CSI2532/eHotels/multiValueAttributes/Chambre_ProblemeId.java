package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class Chambre_ProblemeId {
    @Column(name = "numero")
    private int numero;
    @Column(name = "nomHotel")
    private String nomHotel;
    @Column(name = "probleme")
    private String probleme;
}
