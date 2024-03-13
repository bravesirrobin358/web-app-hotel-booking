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
@Table(name = "Hotel")
public class Hotel {
    @Id
    @Column(name = "nomHotel")
    private String nomHotel;
    @Column(name = "classification")
    private int classification;
    @Column(name = "adresse")
    private String adresse;
    @Column(name = "courriel")
    private String courriel;
    @Column(name = "nomChaine")
    private String nomChaine;
    @Column(name = "nombreChambres")
    private int nombreChambres;
    @Column(name = "nasGestionnaire")
    private String nasGestionnaire;
}
