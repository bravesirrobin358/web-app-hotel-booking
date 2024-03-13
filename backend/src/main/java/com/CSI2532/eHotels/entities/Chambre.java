package com.CSI2532.eHotels.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "Chambre")
public class Chambre {
    @EmbeddedId
    private ChambreId chambreId;
    @Column(name = "capacite")
    private int capacite;
    @Column(name = "prix")
    private double prix;
    @Column(name = "vue")
    private Vue vue;
    @Column(name = "peutEtreEtendue")
    private boolean peutEtreEtendue;

    public enum Vue {
        MER,
        MONTAGNE,
        AUCUN
    }
}
