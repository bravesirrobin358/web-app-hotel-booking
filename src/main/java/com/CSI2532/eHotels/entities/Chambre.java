package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Chambre {
    @Column
    private int numero;
    @Column
    private Capacite capacite;
    @Column
    private double prix;
    @Column
    private Vue vue;
    @Column
    private boolean peutEtreEtendue;

    public enum Capacite {
        SIMPLE,
        DOUBLE
    }
    public enum Vue {
        MER,
        MONTAGNE
    }
}
