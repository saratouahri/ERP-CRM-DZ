package com.dz.erp.config;

import com.fasterxml.jackson.annotation.JsonIgnore;

public abstract class HibernateProxyMixin {
    @JsonIgnore
    abstract Object getHibernateLazyInitializer();
}