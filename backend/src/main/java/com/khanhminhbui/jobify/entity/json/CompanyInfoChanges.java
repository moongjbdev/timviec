package com.khanhminhbui.jobify.entity.json;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

@Getter
@Setter
@NoArgsConstructor
public class CompanyInfoChanges implements Serializable {

    private String name;
    private String description;
    private String address;
    private String website;
    private String industry;
    private String companySize;
    private String email;
    private String phone;
}