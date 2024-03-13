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
@Table(name = "Employe")
public class Employe {
    @Id
    @Column(name = "nas")
    private int nas;
    @Column(name = "poste")
    private String poste;
    @Column(name = "hotelStation")
    private String hotelStation;
}
