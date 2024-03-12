package com.CSI2532.eHotels.multiValueAttributes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Email {
    @Column
    private String email;
}
