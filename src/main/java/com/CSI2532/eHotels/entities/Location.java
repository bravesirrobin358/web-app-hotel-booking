package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

import java.sql.Date;

@Getter
@Setter
@Entity
public class Location {
    @Id
    @Column
    private Date dataDebut;
    @Column
    private Date dateFin;
    @Column
    private Date dateReservee;
}
