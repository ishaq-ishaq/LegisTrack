import { Controller, Get, Param } from "@nestjs/common";
import { ConstituencyService } from "./constituency.service";

@Controller("constituency")
export class ConstituencyController {
  constructor(private readonly service: ConstituencyService) {}

  @Get("lgas")
  lgas() {
    return this.service.lgas();
  }

  @Get("lgas/:lgaId/wards")
  wards(@Param("lgaId") lgaId: string) {
    return this.service.wards(lgaId);
  }

  @Get("wards/:wardId/polling-units")
  pollingUnits(@Param("wardId") wardId: string) {
    return this.service.pollingUnits(wardId);
  }

  @Get("polling-units/:pollingUnitId/representative")
  representative(@Param("pollingUnitId") pollingUnitId: string) {
    return this.service.representative(pollingUnitId);
  }
}
