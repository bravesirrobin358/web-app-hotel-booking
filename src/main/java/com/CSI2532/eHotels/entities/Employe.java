package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Employe extends Utilisateur {
    @Column
    private String poste;
}
