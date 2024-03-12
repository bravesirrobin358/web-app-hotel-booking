package com.CSI2532.eHotels.attributeRelations;

import com.CSI2532.eHotels.entities.Chambre;
import com.CSI2532.eHotels.multiValueAttributes.ChambreCommodite;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

import javax.sql.CommonDataSource;

@Getter
@Setter
@Entity
public class Chambre_ChambreCommodite {
    @Column
    private Chambre chambre;
    @Column
    private ChambreCommodite commodite;
}
