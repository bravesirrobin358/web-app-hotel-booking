package com.CSI2532.eHotels.attributeRelations;

import com.CSI2532.eHotels.multiValueAttributes.NumeroTelephone;
import com.CSI2532.eHotels.entities.ChaineHoteliere;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class ChaineHoteliere_NumeroTelephone {
    @Column
    private ChaineHoteliere chaineHoteliere;
    @Column
    private NumeroTelephone numeroTelephone;
}
