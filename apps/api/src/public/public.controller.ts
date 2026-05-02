import { Controller, Get, Header, Param, Query } from "@nestjs/common";
import { PublicService } from "./public.service";

@Controller("public")
export class PublicController {
  constructor(private readonly service: PublicService) {}

  private assembly(assembly?: string, assemblyId?: string) {
    return assemblyId || assembly;
  }

  @Get("assemblies")
  @Header("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400")
  assemblies() {
    return this.service.assemblies();
  }

  @Get("assemblies/current")
  @Header("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400")
  currentAssembly() {
    return this.service.currentAssembly();
  }

  @Get("home")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  home(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.home(this.assembly(assembly, assemblyId));
  }

  @Get("bills")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  bills(@Query("q") q?: string, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.bills(q, this.assembly(assembly, assemblyId));
  }

  @Get("bills/:id")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  bill(@Param("id") id: string, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.bill(id, this.assembly(assembly, assemblyId));
  }

  @Get("members")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  members(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.members(this.assembly(assembly, assemblyId));
  }

  @Get("members/:id")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  member(@Param("id") id: string, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.member(id, this.assembly(assembly, assemblyId));
  }

  @Get("parties")
  @Header("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400")
  parties() {
    return this.service.parties();
  }

  @Get("motions")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  motions(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.motions(this.assembly(assembly, assemblyId));
  }

  @Get("committees")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  committees(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.committees(this.assembly(assembly, assemblyId));
  }

  @Get("hearings")
  @Header("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
  hearings(
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string,
    @Query("committeeId") committeeId?: string,
    @Query("billId") billId?: string,
    @Query("motionId") motionId?: string,
    @Query("status") status?: string,
    @Query("timing") timing?: string
  ) {
    return this.service.hearings(this.assembly(assembly, assemblyId), { committeeId, billId, motionId, status, timing });
  }

  @Get("hearings/:id")
  @Header("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
  hearing(@Param("id") id: string, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.hearing(id, this.assembly(assembly, assemblyId));
  }

  @Get("sessions")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  sessions(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.sessions(this.assembly(assembly, assemblyId));
  }

  @Get("sessions/:id")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  session(@Param("id") id: string, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.session(id, this.assembly(assembly, assemblyId));
  }

  @Get("calendar")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  calendar(
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string,
    @Query("from") from?: string,
    @Query("to") to?: string
  ) {
    return this.service.calendar(this.assembly(assembly, assemblyId), { from, to });
  }

  @Get("documents")
  @Header("Cache-Control", "public, max-age=120, stale-while-revalidate=600")
  documents(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.documents(this.assembly(assembly, assemblyId));
  }

  @Get("search")
  @Header("Cache-Control", "public, max-age=10, stale-while-revalidate=60")
  search(@Query("q") q = "", @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.search(q, this.assembly(assembly, assemblyId));
  }

  @Get("search/suggest")
  @Header("Cache-Control", "public, max-age=5, stale-while-revalidate=30")
  suggest(@Query("q") q = "", @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.suggest(q, this.assembly(assembly, assemblyId));
  }
}
