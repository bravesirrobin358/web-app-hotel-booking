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
@Table(name = "Utilisateur")
public class Utilisateur {
    @Id
    @Column(name = "nas")
    private int nas;
    @Column(name = "prenom")
    private String prenom;
    @Column(name = "nomFamille")
    private String nomFamille;
    @Column(name = "adresse")
    private String adresse;
}
