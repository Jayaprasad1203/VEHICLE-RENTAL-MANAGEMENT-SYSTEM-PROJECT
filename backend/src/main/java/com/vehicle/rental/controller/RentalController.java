package com.vehicle.rental.controller;

import com.vehicle.rental.dto.RentalDTO;
import com.vehicle.rental.entity.RentalStatus;
import com.vehicle.rental.entity.User;
import com.vehicle.rental.entity.UserRole;
import com.vehicle.rental.service.RentalService;
import com.vehicle.rental.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = "http://localhost:3000")
public class RentalController {

    @Autowired
    private RentalService rentalService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<RentalDTO>> getAllRentals() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User currentUser = userService.getUserByEmail(email);

        List<RentalDTO> rentals;
        if (currentUser.getRole() == UserRole.ADMIN) {
            rentals = rentalService.getAllRentals();
        } else {
            rentals = rentalService.getAllRentals().stream()
                    .filter(r -> r.getUserId() != null && r.getUserId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        }
        return ResponseEntity.ok(rentals);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RentalDTO> getRentalById(@PathVariable Long id) {
        RentalDTO rental = rentalService.getRentalById(id);
        return ResponseEntity.ok(rental);
    }

    @PostMapping
    public ResponseEntity<RentalDTO> createRental(@Valid @RequestBody RentalDTO rentalDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        User currentUser = userService.getUserByEmail(email);
        rentalDTO.setUserId(currentUser.getId());
        RentalDTO createdRental = rentalService.createRental(rentalDTO);
        return new ResponseEntity<>(createdRental, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RentalDTO> updateRental(
            @PathVariable Long id,
            @Valid @RequestBody RentalDTO rentalDTO) {
        RentalDTO updatedRental = rentalService.updateRental(id, rentalDTO);
        return ResponseEntity.ok(updatedRental);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRental(@PathVariable Long id) {
        rentalService.deleteRental(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<RentalDTO> completeRental(@PathVariable Long id) {
        RentalDTO completedRental = rentalService.completeRental(id);
        return ResponseEntity.ok(completedRental);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<RentalDTO> cancelRental(@PathVariable Long id) {
        RentalDTO cancelledRental = rentalService.cancelRental(id);
        return ResponseEntity.ok(cancelledRental);
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<RentalDTO> approveRental(@PathVariable Long id) {
        RentalDTO approvedRental = rentalService.approveRental(id);
        return ResponseEntity.ok(approvedRental);
    }

    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<List<RentalDTO>> getRentalsByVehicleId(@PathVariable Long vehicleId) {
        List<RentalDTO> rentals = rentalService.getRentalsByVehicleId(vehicleId);
        return ResponseEntity.ok(rentals);
    }

    @GetMapping("/customer/{email}")
    public ResponseEntity<List<RentalDTO>> getRentalsByCustomerEmail(@PathVariable String email) {
        List<RentalDTO> rentals = rentalService.getRentalsByCustomerEmail(email);
        return ResponseEntity.ok(rentals);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<RentalDTO>> getRentalsByStatus(@PathVariable RentalStatus status) {
        List<RentalDTO> rentals = rentalService.getRentalsByStatus(status);
        return ResponseEntity.ok(rentals);
    }

    @GetMapping("/active")
    public ResponseEntity<List<RentalDTO>> getActiveRentals() {
        List<RentalDTO> activeRentals = rentalService.getActiveRentals();
        return ResponseEntity.ok(activeRentals);
    }
}
