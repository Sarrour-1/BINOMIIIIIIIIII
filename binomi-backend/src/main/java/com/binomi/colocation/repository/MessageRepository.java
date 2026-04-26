package com.binomi.colocation.repository;

import com.binomi.colocation.model.Message;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface MessageRepository extends MongoRepository<Message, String> {

    @Query("{ 'spaceId': ?0, 'recipientId': null }")
    List<Message> findGroupMessages(String spaceId, Sort sort);

    @Query("{ 'spaceId': ?0, $or: [ { 'senderId': ?1, 'recipientId': ?2 }, { 'senderId': ?2, 'recipientId': ?1 } ] }")
    List<Message> findPrivateMessages(String spaceId, String userId1, String userId2, Sort sort);
}
