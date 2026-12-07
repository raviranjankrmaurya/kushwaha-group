package com.kushwaha.api.machinery;

import com.kushwaha.api.common.PageResponse;
import com.kushwaha.api.machinery.MachineDtos.MachineSummary;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Read-only machinery endpoints. Editing arrives with the Phase 5 ERP module. */
public final class MachineControllers {

    private MachineControllers() {
    }

    @RestController
    @RequestMapping("/api/v1/public/machines")
    public static class PublicMachineController {

        private final MachineService service;

        public PublicMachineController(MachineService service) {
            this.service = service;
        }

        @GetMapping
        public PageResponse<MachineSummary> list(@PageableDefault(size = 24) Pageable pageable) {
            return service.published(pageable);
        }

        @GetMapping("/{id}")
        public MachineSummary one(@PathVariable UUID id) {
            return service.publishedById(id);
        }
    }

    @RestController
    @RequestMapping("/api/v1/admin/machines")
    public static class AdminMachineController {

        private final MachineService service;

        public AdminMachineController(MachineService service) {
            this.service = service;
        }

        @GetMapping
        @PreAuthorize("hasAuthority('machine:read')")
        public PageResponse<MachineSummary> list(@PageableDefault(size = 50) Pageable pageable) {
            return service.all(pageable);
        }
    }
}
