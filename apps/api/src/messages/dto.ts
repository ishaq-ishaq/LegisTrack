import { IsIn, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  pollingUnitId?: string;

  @IsOptional()
  @IsString()
  memberId?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(160)
  subject!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  body!: string;

  @IsOptional()
  @IsIn(["NORMAL", "HIGH", "URGENT"])
  priority?: "NORMAL" | "HIGH" | "URGENT";
}

export class ReplyMessageDto {
  @IsString()
  @MinLength(2)
  @MaxLength(5000)
  body!: string;
}
