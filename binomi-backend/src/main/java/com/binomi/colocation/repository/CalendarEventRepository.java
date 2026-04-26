package com.binomi.colocation.repository;

import com.binomi.colocation.model.CalendarEvent;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CalendarEventRepository extends MongoRepository<CalendarEvent, String> {
    List<CalendarEvent> findByHouseIdOrderByDateAsc(String houseId);
    List<CalendarEvent> findByHouseIdAndMemberIdOrderByDateAsc(String houseId, String memberId);
    void deleteByHouseId(String houseId);
}
