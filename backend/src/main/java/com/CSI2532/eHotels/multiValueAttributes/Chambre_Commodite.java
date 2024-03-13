package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "Chambre_Commodite")
public class Chambre_Commodite {
    @EmbeddedId
    private Chambre_CommoditeId chambre_commoditeId;
}
