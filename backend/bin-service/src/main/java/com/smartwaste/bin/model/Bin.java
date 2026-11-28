package com.smartwaste.bin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA Database Entity mapped to 'bins' table.
 * Task 4: Database Integration and CRUD Operations.
 */
@Entity
@Table(name = "bins")
public class Bin {

    @Id
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String location;

    @Column(name = "fill_level", nullable = false)
    private int fillLevel;

    private String type;

    private String capacity;

    @Column(name = "last_updated")
    private String lastUpdated;

    public Bin() {}

    public Bin(Long id, String name, String location, int fillLevel, String type, String capacity, String lastUpdated) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.fillLevel = fillLevel;
        this.type = type;
        this.capacity = capacity;
        this.lastUpdated = lastUpdated;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public int getFillLevel() { return fillLevel; }
    public void setFillLevel(int fillLevel) { this.fillLevel = fillLevel; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCapacity() { return capacity; }
    public void setCapacity(String capacity) { this.capacity = capacity; }

    public String getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }
}
