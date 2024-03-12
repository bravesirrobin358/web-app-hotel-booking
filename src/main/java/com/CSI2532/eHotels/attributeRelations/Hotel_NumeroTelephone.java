package com.CSI2532.eHotels.attributeRelations;

import com.CSI2532.eHotels.entities.Hotel;
import com.CSI2532.eHotels.multiValueAttributes.NumeroTelephone;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Hotel_NumeroTelephone {
    @Column
    private Hotel hotel;
    @Column
    private NumeroTelephone numeroTelephone;
}
