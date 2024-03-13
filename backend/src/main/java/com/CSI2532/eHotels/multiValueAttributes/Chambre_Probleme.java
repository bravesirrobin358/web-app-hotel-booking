package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "Chambre_Probleme")
public class Chambre_Probleme {
    @EmbeddedId
    private Chambre_ProblemeId chambre_problemeId;
}
