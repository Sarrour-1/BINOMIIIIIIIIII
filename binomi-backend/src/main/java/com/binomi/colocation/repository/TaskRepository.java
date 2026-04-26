package com.binomi.colocation.repository;

import com.binomi.colocation.model.Task;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskRepository extends MongoRepository<Task, String> {
    List<Task> findByHouseIdOrderByCreatedAtDesc(String houseId);
    List<Task> findByHouseIdAndDoneOrderByCreatedAtDesc(String houseId, boolean done);
    void deleteByHouseId(String houseId);
}
