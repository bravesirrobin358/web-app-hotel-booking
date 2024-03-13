package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "ChaineHoteliere_NumeroTelephone")
public class ChaineHoteliere_NumeroTelephone {
    @Column(name = "nomChaine")
    private String nomChaine;
    @Id
    @Column(name = "numeroTelephone")
    private long numeroTelephone;
}
