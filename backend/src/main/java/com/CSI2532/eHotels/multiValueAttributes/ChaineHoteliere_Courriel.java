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
@Table(name = "ChaineHoteliere_Courriel")
public class ChaineHoteliere_Courriel {
    @Column(name = "nomChaine")
    private String nomChaine;
    @Id
    @Column(name = "courriel")
    private String courriel;
}
