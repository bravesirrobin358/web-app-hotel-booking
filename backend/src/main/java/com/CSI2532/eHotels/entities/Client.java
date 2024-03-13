package com.CSI2532.eHotels.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.sql.Date;

@Getter
@Setter
@Entity
@Table(name = "Client")
public class Client {
    @Id
    @Column(name = "nas")
    private int nas;
    @Column(name = "dateEnregistrement")
    private Date dateEnregistrement;
}
