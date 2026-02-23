package com.vehicle.rental.dto;

import com.vehicle.rental.entity.VehicleStatus;
import com.vehicle.rental.entity.VehicleType;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public class VehicleDTO {
    private Long id;

    @NotBlank(message = "Vehicle name is required")
    @Size(min = 2, max = 100, message = "Vehicle name must be between 2 and 100 characters")
    private String name;

    @NotNull(message = "Vehicle type is required")
    private VehicleType type;

    @NotBlank(message = "Brand is required")
    @Size(min = 2, max = 50, message = "Brand must be between 2 and 50 characters")
    private String brand;

    @NotNull(message = "Rental price is required")
    @Positive(message = "Rental price must be positive")
    private Double rentalPrice;

    private VehicleStatus status = VehicleStatus.AVAILABLE;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructors
    public VehicleDTO() {}

    public VehicleDTO(String name, VehicleType type, String brand, Double rentalPrice, String description) {
        this.name = name;
        this.type = type;
        this.brand = brand;
        this.rentalPrice = rentalPrice;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public VehicleType getType() {
        return type;
    }

    public void setType(VehicleType type) {
        this.type = type;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public Double getRentalPrice() {
        return rentalPrice;
    }

    public void setRentalPrice(Double rentalPrice) {
        this.rentalPrice = rentalPrice;
    }

    public VehicleStatus getStatus() {
        return status;
    }

    public void setStatus(VehicleStatus status) {
        this.status = status;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
