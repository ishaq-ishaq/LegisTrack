import { IsIn, IsString, MaxLength, MinLength } from "class-validator";

export class MemberReplyDto {
  @IsString()
  @MinLength(2)
  @MaxLength(5000)
  body!: string;
}

export class UpdateMessageStatusDto {
  @IsIn(["NEW", "OPEN", "RESPONDED", "CLOSED", "ARCHIVED"])
  status!: "NEW" | "OPEN" | "RESPONDED" | "CLOSED" | "ARCHIVED";
}
