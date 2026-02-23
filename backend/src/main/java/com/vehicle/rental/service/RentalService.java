package com.vehicle.rental.service;

import com.vehicle.rental.dto.RentalDTO;
import com.vehicle.rental.entity.Rental;
import com.vehicle.rental.entity.RentalStatus;
import com.vehicle.rental.entity.User;
import com.vehicle.rental.entity.Vehicle;
import com.vehicle.rental.entity.VehicleStatus;
import com.vehicle.rental.repository.RentalRepository;
import com.vehicle.rental.repository.VehicleRepository;
import com.vehicle.rental.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RentalService {

    @Autowired
    private RentalRepository rentalRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private UserService userService;

    public List<RentalDTO> getAllRentals() {
        return rentalRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public RentalDTO getRentalById(Long id) {
        Rental rental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));
        return convertToDTO(rental);
    }

    @Transactional
    public RentalDTO createRental(RentalDTO rentalDTO) {
        // Check if vehicle exists and is available
        Vehicle vehicle = vehicleRepository.findById(rentalDTO.getVehicleId())
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + rentalDTO.getVehicleId()));

        // Check if vehicle is already rented
        if (vehicle.getStatus() != VehicleStatus.AVAILABLE) {
            throw new RuntimeException("Vehicle is not available for rental");
        }

        // Check for overlapping rentals
        List<Rental> existingRentals = rentalRepository.findByVehicleIdAndStatusIn(
                rentalDTO.getVehicleId(),
                List.of(RentalStatus.ACTIVE, RentalStatus.PENDING)
        );

        boolean hasOverlappingRental = existingRentals.stream()
                .anyMatch(existing -> {
                    LocalDateTime s1 = existing.getStartDate();
                    LocalDateTime e1 = existing.getEndDate();
                    LocalDateTime s2 = rentalDTO.getStartDate();
                    LocalDateTime e2 = rentalDTO.getEndDate();
                    return s1.isBefore(e2) && s2.isBefore(e1);
                });

        if (hasOverlappingRental) {
            throw new RuntimeException("Vehicle is not available for the selected dates");
        }

        // Create rental
        Rental rental = convertToEntity(rentalDTO);
        rental.setVehicle(vehicle);

        // Update vehicle status only if rental is approved
        if (rental.getStatus() == RentalStatus.ACTIVE) {
            vehicle.setStatus(VehicleStatus.RENTED);
            vehicleRepository.save(vehicle);
        }

        Rental savedRental = rentalRepository.save(rental);
        return convertToDTO(savedRental);
    }

    @Transactional
    public RentalDTO updateRental(Long id, RentalDTO rentalDTO) {
        Rental existingRental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));

        existingRental.setCustomerName(rentalDTO.getCustomerName());
        existingRental.setCustomerEmail(rentalDTO.getCustomerEmail());
        existingRental.setCustomerPhone(rentalDTO.getCustomerPhone());
        existingRental.setStartDate(rentalDTO.getStartDate());
        existingRental.setEndDate(rentalDTO.getEndDate());
        existingRental.setTotalPrice(rentalDTO.getTotalPrice());
        existingRental.setStatus(rentalDTO.getStatus());

        Rental updatedRental = rentalRepository.save(existingRental);
        return convertToDTO(updatedRental);
    }

    @Transactional
    public void deleteRental(Long id) {
        Rental rental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));

        // If rental is active, make vehicle available again
        if (rental.getStatus() == RentalStatus.ACTIVE) {
            Vehicle vehicle = rental.getVehicle();
            vehicle.setStatus(VehicleStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
        }

        rentalRepository.deleteById(id);
    }

    @Transactional
    public RentalDTO completeRental(Long id) {
        Rental rental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));

        rental.setStatus(RentalStatus.COMPLETED);
        
        // Make vehicle available again
        Vehicle vehicle = rental.getVehicle();
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);

        Rental updatedRental = rentalRepository.save(rental);
        return convertToDTO(updatedRental);
    }

    @Transactional
    public RentalDTO cancelRental(Long id) {
        Rental rental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));

        rental.setStatus(RentalStatus.CANCELLED);

        // Make vehicle available again
        Vehicle vehicle = rental.getVehicle();
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);

        Rental updatedRental = rentalRepository.save(rental);
        return convertToDTO(updatedRental);
    }

    @Transactional
    public RentalDTO approveRental(Long id) {
        Rental rental = rentalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental not found with id: " + id));

        if (rental.getStatus() != RentalStatus.PENDING) {
            throw new RuntimeException("Only pending rentals can be approved");
        }

        rental.setStatus(RentalStatus.ACTIVE);

        // Update vehicle status to rented
        Vehicle vehicle = rental.getVehicle();
        vehicle.setStatus(VehicleStatus.RENTED);
        vehicleRepository.save(vehicle);

        Rental updatedRental = rentalRepository.save(rental);
        return convertToDTO(updatedRental);
    }

    public List<RentalDTO> getRentalsByVehicleId(Long vehicleId) {
        return rentalRepository.findByVehicleId(vehicleId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RentalDTO> getRentalsByCustomerEmail(String customerEmail) {
        return rentalRepository.findByCustomerEmail(customerEmail).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RentalDTO> getRentalsByStatus(RentalStatus status) {
        return rentalRepository.findByStatus(status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RentalDTO> getActiveRentals() {
        return rentalRepository.findByStatus(RentalStatus.ACTIVE).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private RentalDTO convertToDTO(Rental rental) {
        RentalDTO dto = new RentalDTO();
        dto.setId(rental.getId());
        dto.setCustomerName(rental.getCustomerName());
        dto.setCustomerEmail(rental.getCustomerEmail());
        dto.setCustomerPhone(rental.getCustomerPhone());
        dto.setStartDate(rental.getStartDate());
        dto.setEndDate(rental.getEndDate());
        dto.setTotalPrice(rental.getTotalPrice());
        dto.setStatus(rental.getStatus());
        dto.setVehicleId(rental.getVehicle().getId());
        dto.setVehicleName(rental.getVehicle().getName());
        dto.setUserId(rental.getUser() != null ? rental.getUser().getId() : null);
        dto.setUserName(rental.getUser() != null ? rental.getUser().getName() : null);
        dto.setCreatedAt(rental.getCreatedAt());
        dto.setUpdatedAt(rental.getUpdatedAt());
        return dto;
    }

    private Rental convertToEntity(RentalDTO dto) {
        Rental rental = new Rental();
        rental.setCustomerName(dto.getCustomerName());
        rental.setCustomerEmail(dto.getCustomerEmail());
        rental.setCustomerPhone(dto.getCustomerPhone());
        rental.setStartDate(dto.getStartDate());
        rental.setEndDate(dto.getEndDate());
        rental.setTotalPrice(dto.getTotalPrice());
        rental.setStatus(dto.getStatus());
        if (dto.getUserId() != null) {
            User user = userService.getUserById(dto.getUserId());
            rental.setUser(user);
        }
        return rental;
    }
}
