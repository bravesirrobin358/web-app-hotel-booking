package com.CSI2532.eHotels.attributeRelations;

import com.CSI2532.eHotels.entities.Chambre;
import com.CSI2532.eHotels.multiValueAttributes.ChambreProbleme;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Chambre_ChambreProbleme {
    @Column
    private Chambre chambre;
    @Column
    private ChambreProbleme probleme;
}
