package com.vehicle.rental.service;

import com.vehicle.rental.dto.VehicleDTO;
import com.vehicle.rental.entity.Vehicle;
import com.vehicle.rental.entity.VehicleStatus;
import com.vehicle.rental.entity.VehicleType;
import com.vehicle.rental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VehicleService {

    @Autowired
    private VehicleRepository vehicleRepository;

    public List<VehicleDTO> getAllVehicles() {
        return vehicleRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public VehicleDTO getVehicleById(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));
        return convertToDTO(vehicle);
    }

    public VehicleDTO createVehicle(VehicleDTO vehicleDTO) {
        Vehicle vehicle = convertToEntity(vehicleDTO);
        Vehicle savedVehicle = vehicleRepository.save(vehicle);
        return convertToDTO(savedVehicle);
    }

    public VehicleDTO updateVehicle(Long id, VehicleDTO vehicleDTO) {
        Vehicle existingVehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));
        
        existingVehicle.setName(vehicleDTO.getName());
        existingVehicle.setType(vehicleDTO.getType());
        existingVehicle.setBrand(vehicleDTO.getBrand());
        existingVehicle.setRentalPrice(vehicleDTO.getRentalPrice());
        existingVehicle.setDescription(vehicleDTO.getDescription());
        existingVehicle.setStatus(vehicleDTO.getStatus());
        
        Vehicle updatedVehicle = vehicleRepository.save(existingVehicle);
        return convertToDTO(updatedVehicle);
    }

    @Transactional
    public void deleteVehicle(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));
        
        // Check if vehicle has active rentals
        if (vehicle.getRentals() != null && !vehicle.getRentals().isEmpty()) {
            boolean hasActiveRental = vehicle.getRentals().stream()
                    .anyMatch(rental -> rental.getStatus().name().equals("ACTIVE"));
            
            if (hasActiveRental) {
                throw new RuntimeException("Cannot delete vehicle with active rentals");
            }
        }
        
        vehicleRepository.deleteById(id);
    }

    public List<VehicleDTO> getVehiclesByType(VehicleType type) {
        return vehicleRepository.findByType(type).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<VehicleDTO> getVehiclesByStatus(VehicleStatus status) {
        return vehicleRepository.findByStatus(status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<VehicleDTO> searchVehiclesByName(String name) {
        return vehicleRepository.findByNameContainingIgnoreCase(name).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private VehicleDTO convertToDTO(Vehicle vehicle) {
        VehicleDTO dto = new VehicleDTO();
        dto.setId(vehicle.getId());
        dto.setName(vehicle.getName());
        dto.setType(vehicle.getType());
        dto.setBrand(vehicle.getBrand());
        dto.setRentalPrice(vehicle.getRentalPrice());
        dto.setStatus(vehicle.getStatus());
        dto.setDescription(vehicle.getDescription());
        dto.setCreatedAt(vehicle.getCreatedAt());
        dto.setUpdatedAt(vehicle.getUpdatedAt());
        return dto;
    }

    private Vehicle convertToEntity(VehicleDTO dto) {
        Vehicle vehicle = new Vehicle();
        vehicle.setName(dto.getName());
        vehicle.setType(dto.getType());
        vehicle.setBrand(dto.getBrand());
        vehicle.setRentalPrice(dto.getRentalPrice());
        vehicle.setStatus(dto.getStatus());
        vehicle.setDescription(dto.getDescription());
        return vehicle;
    }
}
