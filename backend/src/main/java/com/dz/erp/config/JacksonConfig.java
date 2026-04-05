package com.dz.erp.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.hibernate.proxy.HibernateProxy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

@Configuration
public class JacksonConfig {

    @Bean
    public ObjectMapper objectMapper(Jackson2ObjectMapperBuilder builder) {
        ObjectMapper mapper = builder.createXmlMapper(false).build();

        // ✅ Ignorer les propriétés vides (évite l'erreur sur les proxies Hibernate)
        mapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);

        // ✅ Ignorer les getters de Hibernate qui causent des problèmes
        mapper.addMixIn(HibernateProxy.class, HibernateProxyMixin.class);

        return mapper;
    }
}