package com.smartwaste.bin.service;

import com.smartwaste.bin.model.Bin;
import com.smartwaste.bin.repository.BinRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Random;

/**
 * Business Logic Service Layer backed by Spring Data JPA (BinRepository).
 * Task 2 & Task 4: REST API Development, Database Integration & CRUD Operations.
 */
@Service
public class BinService {

    private final BinRepository binRepository;

    public BinService(BinRepository binRepository) {
        this.binRepository = binRepository;
    }

    @PostConstruct
    public void seedDatabase() {
        if (binRepository.count() == 0) {
            binRepository.save(new Bin(12L, "Bin #12", "Main Road", 40, "Dry Waste", "1000 L", "5 mins ago"));
            binRepository.save(new Bin(18L, "Bin #18", "Bus Stand", 75, "Wet Waste", "1200 L", "2 mins ago"));
            binRepository.save(new Bin(25L, "Bin #25", "Market Area", 95, "Mixed Waste", "1500 L", "Just now"));
            binRepository.save(new Bin(31L, "Bin #31", "Station Road", 90, "Recyclables", "1000 L", "1 min ago"));
        }
    }

    // READ ALL (GET)
    public List<Bin> getAllBins() {
        return binRepository.findAll();
    }

    // READ BY ID (GET)
    public Optional<Bin> getBinById(Long id) {
        return binRepository.findById(id);
    }

    // READ URGENT BINS >= 80% (GET)
    public List<Bin> getUrgentBins() {
        return binRepository.findByFillLevelGreaterThanEqual(80);
    }

    // CREATE NEW BIN (POST)
    public Bin createBin(Bin bin) {
        if (bin.getId() == null) {
            bin.setId((long) (new Random().nextInt(80) + 40));
        }
        if (bin.getLastUpdated() == null) {
            bin.setLastUpdated("Just now");
        }
        return binRepository.save(bin);
    }

    // UPDATE FULL BIN (PUT)
    public Optional<Bin> updateBin(Long id, Bin updatedBin) {
        return binRepository.findById(id).map(existing -> {
            if (updatedBin.getName() != null) existing.setName(updatedBin.getName());
            if (updatedBin.getLocation() != null) existing.setLocation(updatedBin.getLocation());
            existing.setFillLevel(updatedBin.getFillLevel());
            if (updatedBin.getType() != null) existing.setType(updatedBin.getType());
            if (updatedBin.getCapacity() != null) existing.setCapacity(updatedBin.getCapacity());
            existing.setLastUpdated("Just now");
            return binRepository.save(existing);
        });
    }

    // UPDATE BIN FILL PERCENTAGE (PUT)
    public Optional<Bin> updateBinFillLevel(Long id, int fillLevel) {
        return binRepository.findById(id).map(existing -> {
            existing.setFillLevel(fillLevel);
            existing.setLastUpdated("Just now");
            return binRepository.save(existing);
        });
    }

    // DELETE BIN (DELETE)
    public boolean deleteBin(Long id) {
        if (binRepository.existsById(id)) {
            binRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
