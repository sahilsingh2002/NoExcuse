package com.syshtum.noexcuse.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.syshtum.noexcuse.dto.activity.ActivityHistoryResponseDTO;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.activity.ProgressLog;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import com.syshtum.noexcuse.repository.activity.ProgressLogRepository;

@Service 
@RequiredArgsConstructor
public class ActivityService {
    private final ProgressLogRepository progressLogRepository;
    public List<ActivityHistoryResponseDTO> getHistory(Integer days, User user){
        return progressLogRepository.findActivityHistory(user.getId(), LocalDateTime.now().minusDays(days), LocalDateTime.now());
    }
}
