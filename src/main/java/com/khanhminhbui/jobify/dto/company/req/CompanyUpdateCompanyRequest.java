package com.khanhminhbui.jobify.dto.company.req;

import com.khanhminhbui.jobify.entity.json.CompanyInfoChanges;
import com.khanhminhbui.jobify.entity.json.DocumentChange;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CompanyUpdateCompanyRequest {
    private CompanyInfoChanges infoChanges;
    private List<DocumentChange> documentChanges;
}