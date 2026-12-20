package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.dto.roadmap.TaskResponseDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.service.TaskService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskControllerTest {

    private static final Long UNIT_ID = 7L;

    @Mock private TaskService taskService;
    @InjectMocks private TaskController controller;

    private final User user = User.builder().id(1L).build();

    @Test
    void reviewTask_lostRace_retriesOnceAndReturnsWinner() {
        TaskResponseDTO dto = mock(TaskResponseDTO.class);
        when(taskService.reviewTask(UNIT_ID, user))
                .thenThrow(new DataIntegrityViolationException("dup"))
                .thenReturn(dto);

        ResponseEntity<TaskResponseDTO> res = controller.reviewTask(UNIT_ID, user);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertEquals(dto, res.getBody());
        verify(taskService, times(2)).reviewTask(UNIT_ID, user);
    }

    @Test
    void reviewTask_badRequest_isNotSwallowed() {
        when(taskService.reviewTask(UNIT_ID, user))
                .thenThrow(new BadRequestException("User does not own this learning unit"));

        assertThrows(BadRequestException.class, () -> controller.reviewTask(UNIT_ID, user));
        verify(taskService, times(1)).reviewTask(UNIT_ID, user);
    }

    @Test
    void reviewTask_retryAlsoFails_propagates() {
        when(taskService.reviewTask(UNIT_ID, user))
                .thenThrow(new DataIntegrityViolationException("dup"))
                .thenThrow(new DataIntegrityViolationException("dup"));

        assertThrows(DataIntegrityViolationException.class, () -> controller.reviewTask(UNIT_ID, user));
        verify(taskService, times(2)).reviewTask(UNIT_ID, user);
    }
}
