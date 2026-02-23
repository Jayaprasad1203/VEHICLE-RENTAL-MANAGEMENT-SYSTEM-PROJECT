package com.vehicle.rental.repository;

import com.vehicle.rental.entity.Rental;
import com.vehicle.rental.entity.RentalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {
    List<Rental> findByVehicleId(Long vehicleId);
    List<Rental> findByCustomerEmail(String customerEmail);
    List<Rental> findByStatus(RentalStatus status);
    List<Rental> findByStartDateBetween(LocalDateTime start, LocalDateTime end);
    List<Rental> findByEndDateBeforeAndStatus(LocalDateTime date, RentalStatus status);
    List<Rental> findByVehicleIdAndStatus(Long vehicleId, RentalStatus status);
    List<Rental> findByVehicleIdAndStatusIn(Long vehicleId, List<RentalStatus> statuses);
    boolean existsByVehicleIdAndStatusIn(Long vehicleId, List<RentalStatus> statuses);
}
