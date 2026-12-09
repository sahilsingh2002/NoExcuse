package com.syshtum.noexcuse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling 
public class NoexcuseApplication {

	public static void main(String[] args) {
		SpringApplication.run(NoexcuseApplication.class, args);
	}

}
