package com.khanhminhbui.jobify;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class JobifyApplication {

	public static void main(String[] args) {
		SpringApplication.run(JobifyApplication.class, args);

	}

}
