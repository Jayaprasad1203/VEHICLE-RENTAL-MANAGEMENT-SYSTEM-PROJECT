package com.vehicle.rental.repository;

import com.vehicle.rental.entity.Vehicle;
import com.vehicle.rental.entity.VehicleStatus;
import com.vehicle.rental.entity.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByType(VehicleType type);
    List<Vehicle> findByStatus(VehicleStatus status);
    List<Vehicle> findByBrandContainingIgnoreCase(String brand);
    List<Vehicle> findByNameContainingIgnoreCase(String name);
    List<Vehicle> findByTypeAndStatus(VehicleType type, VehicleStatus status);
}
