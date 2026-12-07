package com.kushwaha.api.machinery;

import com.kushwaha.api.common.ApiException;
import com.kushwaha.api.common.PageResponse;
import com.kushwaha.api.machinery.MachineDtos.MachineSummary;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MachineService {

    private final MachineRepository repository;

    public MachineService(MachineRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public PageResponse<MachineSummary> published(Pageable pageable) {
        return PageResponse.from(repository.findPublished(pageable), MachineService::toSummary);
    }

    @Transactional(readOnly = true)
    public MachineSummary publishedById(UUID id) {
        return repository.findActiveById(id)
                .filter(machine -> !"INACTIVE".equals(machine.getAvailability()))
                .map(MachineService::toSummary)
                .orElseThrow(() -> ApiException.notFound("Machine"));
    }

    @Transactional(readOnly = true)
    public PageResponse<MachineSummary> all(Pageable pageable) {
        return PageResponse.from(repository.findAllActive(pageable), MachineService::toSummary);
    }

    static MachineSummary toSummary(MachineEntity machine) {
        MachineRateEntity rate = machine.currentRate();
        return new MachineSummary(
                machine.getId(),
                machine.getName(),
                machine.getDivision(),
                machine.getBrand(),
                machine.getModel(),
                machine.getHorsepower(),
                machine.getDescription(),
                rate == null ? null : rate.getRate().toPlainString(),
                rate == null ? null : rate.getUnit(),
                rate == null ? null : rate.getOperatorIncluded(),
                rate == null ? null : rate.getDieselIncluded(),
                machine.getAvailability(),
                machine.isFeatured(),
                machine.isBookingEnabled(),
                null);
    }
}
