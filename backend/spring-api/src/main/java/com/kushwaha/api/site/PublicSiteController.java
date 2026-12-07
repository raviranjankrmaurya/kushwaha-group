package com.kushwaha.api.site;

import com.kushwaha.api.cms.SiteSettingsEntity;
import com.kushwaha.api.cms.SiteSettingsRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, cacheable site settings. Contact details are null until the owner enters them. */
@RestController
@RequestMapping("/api/v1/public")
public class PublicSiteController {

    private final SiteSettingsRepository repository;

    public PublicSiteController(SiteSettingsRepository repository) {
        this.repository = repository;
    }

    public record SiteSettingsDto(
            String brandName,
            String tagline,
            String descriptor,
            String location,
            String phone,
            String whatsapp,
            String email,
            String address) {
    }

    @GetMapping("/site")
    public SiteSettingsDto site() {
        return repository.findById((short) 1)
                .map(PublicSiteController::toDto)
                .orElseGet(() -> new SiteSettingsDto(
                        "KUSHWAHA GROUP", "Building Rural Progress",
                        "AGRICULTURE • MACHINERY • ENGINEERING",
                        "Dinara, Rohtas, Bihar, India", null, null, null, null));
    }

    private static SiteSettingsDto toDto(SiteSettingsEntity entity) {
        return new SiteSettingsDto(entity.getBrandName(), entity.getTagline(), entity.getDescriptor(),
                entity.getLocation(), entity.getPhone(), entity.getWhatsapp(), entity.getEmail(),
                entity.getAddress());
    }
}
