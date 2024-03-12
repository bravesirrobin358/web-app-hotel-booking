package com.CSI2532.eHotels.entities;

import com.CSI2532.eHotels.multiValueAttributes.Email;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Hotel {
    @Id
    @Column
    private String nom;
    @Column
    private Email email;
    @Column
    private int classification;
    @Column
    private int nombreChambres;
    @Column
    private String adresse;
}
