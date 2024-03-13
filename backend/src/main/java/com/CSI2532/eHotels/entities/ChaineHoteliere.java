package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "ChaineHoteliere")
public class ChaineHoteliere {
    @Id
    @Column(name = "nomChaine")
    private String nomChaine;
    @Column(name = "adresse")
    private String addresseBureauxCentraux;
    @Column(name = "nombreHotels")
    private int nombreHotels;
}