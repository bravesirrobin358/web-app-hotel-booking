package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class ChaineHoteliere {
    @Id
    @Column
    private String nom;
    @Column
    private String addresseBureauxCentraux;
    @Column
    private int nombreHotels;
}