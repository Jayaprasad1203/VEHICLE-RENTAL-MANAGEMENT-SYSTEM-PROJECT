package com.vehicle.rental.config;

import com.vehicle.rental.entity.User;
import com.vehicle.rental.entity.UserRole;
import com.vehicle.rental.entity.Vehicle;
import com.vehicle.rental.entity.VehicleType;
import com.vehicle.rental.repository.UserRepository;
import com.vehicle.rental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class DataInitializer {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Bean
    CommandLineRunner initDatabase() {
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            // Create or update admin user with standard credentials
            User admin = userRepository.findByEmail("admin@admin.com").orElse(new User());
            admin.setName("Admin User");
            admin.setEmail("admin@admin.com");
            admin.setPassword(encoder.encode("admin"));
            admin.setRole(UserRole.ADMIN);
            userRepository.save(admin);
            System.out.println("Admin user set: admin@admin.com / admin");

            // Create sample customer user if not exists
            if (userRepository.findByEmail("customer@example.com").isEmpty()) {
                User customer = new User("Customer User", "customer@example.com", encoder.encode("customer123"), UserRole.USER);
                userRepository.save(customer);
                System.out.println("Customer user created: customer@example.com / customer123");
            }

            // Add sample vehicles if not exist
            if (vehicleRepository.count() == 0) {
                vehicleRepository.save(new Vehicle("Toyota Camry", VehicleType.CAR, "Toyota", 45.0, "Reliable sedan with excellent fuel economy"));
                vehicleRepository.save(new Vehicle("Honda Civic", VehicleType.CAR, "Honda", 40.0, "Compact car perfect for city driving"));
                vehicleRepository.save(new Vehicle("Harley Davidson", VehicleType.BIKE, "Harley", 75.0, "Premium motorcycle for long rides"));
                vehicleRepository.save(new Vehicle("Vespa Primavera", VehicleType.SCOOTER, "Vespa", 25.0, "Stylish scooter for urban commuting"));
                vehicleRepository.save(new Vehicle("Ford F-150", VehicleType.TRUCK, "Ford", 80.0, "Powerful pickup truck for heavy loads"));
                vehicleRepository.save(new Vehicle("Mercedes Sprinter", VehicleType.VAN, "Mercedes", 90.0, "Spacious van for group travel"));
                System.out.println("Sample vehicles initialized successfully!");
            }
        };
    }
}
