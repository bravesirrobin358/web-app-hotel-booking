package com.CSI2532.eHotels.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.sql.Date;

@Getter
@Setter
@Entity
@Table(name = "Location")
public class Location {
    @EmbeddedId
    private LocationId locationId;
    @Column(name = "dateFin")
    private Date dateFin;
    @Column(name = "dateReserve")
    private Date dateReserve;
    @Column(name = "nasClient")
    private int nasClient;
    @Column(name = "nasEmploye")
    private String nasEmploye;
}
