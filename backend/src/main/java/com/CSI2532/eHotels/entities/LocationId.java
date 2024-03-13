package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

import java.sql.Date;

@Getter
@Setter
@Embeddable
public class LocationId {
    @Column(name = "dateDebut")
    private Date dateDebut;
    @Column(name = "numero")
    private int numero;
    @Column(name = "nomHotel")
    private String nomHotel;
}
