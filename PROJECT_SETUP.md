# Vehicle Rental Management System

A full-stack application built with Java Spring Boot backend and React frontend for managing vehicle rentals.

## 🚀 Features

- **Add Vehicles**: Create new vehicle entries with details
- **View Vehicles**: Display all vehicles in a responsive grid
- **Edit Vehicles**: Update existing vehicle information
- **Delete Vehicles**: Remove vehicles from the system
- **Search & Filter**: Search vehicles by name and brand
- **Real-time Updates**: Instant UI updates after CRUD operations

## 🛠️ Technology Stack

### Backend
- **Java 17**
- **Spring Boot 3.2.0**
- **Spring Data JPA**
- **H2 Database** (In-memory)
- **Maven**

### Frontend
- **React 18**
- **Axios** (HTTP client)
- **CSS3** (Styling)

## 📁 Project Structure

```
vehicle-rental-system/
├── backend/                    # Spring Boot Application
│   ├── src/main/java/com/vehicle/rental/
│   │   ├── VehicleRentalApplication.java
│   │   ├── entity/            # JPA Entities
│   │   ├── dto/              # Data Transfer Objects
│   │   ├── repository/       # Spring Data Repositories
│   │   ├── service/          # Business Logic
│   │   └── controller/       # REST Controllers
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml               # Maven Configuration
├── src/                      # React Application
│   ├── components/           # React Components
│   ├── services/            # API Services
│   └── App.js               # Main App Component
└── package.json             # Node.js Dependencies
```

## 🚀 Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- Maven 3.6+
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies and build:**
   ```bash
   mvn clean install
   ```

3. **Run the Spring Boot application:**
   ```bash
   mvn spring-boot:run
   ```

4. **Backend will be available at:** `http://localhost:8080`

5. **H2 Console:** `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:vehicledb`
   - Username: `sa`
   - Password: `password`

### Frontend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the React development server:**
   ```bash
   npm start
   ```

3. **Frontend will be available at:** `http://localhost:3000`

## 🎯 Usage Guide

### Adding a New VehicleThe required dependency `axios` has been successfully installed. 

### Summary of the Project Structure:
- **Backend (Spring Boot)**
  - `VehicleRentalApplication.java`: Main application class.
  - `Vehicle.java`, `VehicleType.java`, `VehicleStatus.java`: Entity classes.
  - `VehicleDTO.java`: Data Transfer Object for vehicles.
  - `VehicleRepository.java`: Repository interface for database operations.
  - `VehicleService.java`: Service class for business logic.
  - `VehicleController.java`: REST controller for handling API requests.
  - `application.properties`: Configuration file for the application.

- **Frontend (React)**
  - `api.js`: Axios instance for API calls.
  - `VehicleForm.jsx`: Component for adding and editing vehicles.
  - `VehicleList.jsx`: Component for displaying the list of vehicles.
  - `Home.jsx`: Main component that integrates the form and list.

### Next Steps:
1. **Run the Spring Boot backend** to ensure the API is available.
2. **Run the React frontend** to test the complete functionality.

Let me execute the command to run the Spring Boot backend. 

<execute_command>
<command>cd backend && mvn spring-boot:run</command>
</execute_command>
