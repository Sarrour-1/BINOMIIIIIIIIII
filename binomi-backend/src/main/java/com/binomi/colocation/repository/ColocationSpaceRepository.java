package com.binomi.colocation.repository;

import com.binomi.colocation.model.ColocationSpace;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ColocationSpaceRepository extends MongoRepository<ColocationSpace, String> {
    Optional<ColocationSpace> findByCode(String code);
    List<ColocationSpace> findByMemberIdsContaining(String userId);
    Optional<ColocationSpace> findByPostIdAndMemberIdsContaining(String postId, String userId);
    boolean existsByCode(String code);
}
