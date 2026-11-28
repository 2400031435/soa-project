package com.smartwaste.bin.repository;

import com.smartwaste.bin.model.Bin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA Repository for Smart Bins Database Table.
 * Task 4: Database Integration and CRUD Operations.
 */
@Repository
public interface BinRepository extends JpaRepository<Bin, Long> {

    List<Bin> findByFillLevelGreaterThanEqual(int threshold);
}
