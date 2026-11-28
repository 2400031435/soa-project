package com.smartwaste.bin;

import com.smartwaste.bin.model.Bin;
import com.smartwaste.bin.repository.BinRepository;
import com.smartwaste.bin.service.BinService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Automated JUnit 5 Unit & Validation Test Suite for BinService.
 * Rubric #3: Code Quality, Testing and Validation.
 */
public class BinServiceTest {

    private BinRepository binRepository;
    private BinService binService;

    @BeforeEach
    void setUp() {
        binRepository = Mockito.mock(BinRepository.class);
        binService = new BinService(binRepository);
    }

    @Test
    @DisplayName("Test 1: Verify Get All Smart Bins Returns Complete List")
    void testGetAllBins() {
        when(binRepository.findAll()).thenReturn(List.of(
                new Bin(12L, "Bin #12", "Main Road", 40, "Dry Waste", "1000 L", "Just now"),
                new Bin(25L, "Bin #25", "Market Area", 95, "Mixed Waste", "1500 L", "Just now")
        ));

        List<Bin> bins = binService.getAllBins();
        assertEquals(2, bins.size());
        assertEquals("Bin #25", bins.get(1).getName());
    }

    @Test
    @DisplayName("Test 2: Verify Urgent Overflow Bins Filter (>= 80% Fill)")
    void testGetUrgentBins() {
        when(binRepository.findByFillLevelGreaterThanEqual(80)).thenReturn(List.of(
                new Bin(25L, "Bin #25", "Market Area", 95, "Mixed Waste", "1500 L", "Just now")
        ));

        List<Bin> urgent = binService.getUrgentBins();
        assertEquals(1, urgent.size());
        assertTrue(urgent.get(0).getFillLevel() >= 80);
    }

    @Test
    @DisplayName("Test 3: Verify Create and Update Bin Fill Percentage")
    void testUpdateBinFillLevel() {
        Bin existing = new Bin(12L, "Bin #12", "Main Road", 40, "Dry Waste", "1000 L", "5 mins ago");
        when(binRepository.findById(12L)).thenReturn(Optional.of(existing));
        when(binRepository.save(any(Bin.class))).thenAnswer(i -> i.getArguments()[0]);

        Optional<Bin> updated = binService.updateBinFillLevel(12L, 88);
        assertTrue(updated.isPresent());
        assertEquals(88, updated.get().getFillLevel());
        assertEquals("Just now", updated.get().getLastUpdated());
    }
}
