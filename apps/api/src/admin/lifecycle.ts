import { BadRequestException } from "@nestjs/common";
import { BillStage, MotionStatus } from "@prisma/client";

export const BILL_TRANSITIONS: Record<BillStage, BillStage[]> = {
  [BillStage.DRAFTING]: [BillStage.FIRST_READING, BillStage.WITHDRAWN],
  [BillStage.FIRST_READING]: [BillStage.SECOND_READING, BillStage.WITHDRAWN],
  [BillStage.SECOND_READING]: [BillStage.COMMITTEE_REVIEW, BillStage.WITHDRAWN],
  [BillStage.COMMITTEE_REVIEW]: [BillStage.THIRD_READING, BillStage.WITHDRAWN],
  [BillStage.THIRD_READING]: [BillStage.PASSED, BillStage.WITHDRAWN],
  [BillStage.PASSED]: [BillStage.ASSENTED],
  [BillStage.ASSENTED]: [],
  [BillStage.WITHDRAWN]: []
};

export const MOTION_TRANSITIONS: Record<MotionStatus, MotionStatus[]> = {
  [MotionStatus.PENDING]: [MotionStatus.PROPOSED, MotionStatus.WITHDRAWN],
  [MotionStatus.PROPOSED]: [MotionStatus.DEBATED, MotionStatus.WITHDRAWN],
  [MotionStatus.DEBATED]: [MotionStatus.ADOPTED, MotionStatus.REJECTED, MotionStatus.WITHDRAWN],
  [MotionStatus.ADOPTED]: [],
  [MotionStatus.REJECTED]: [],
  [MotionStatus.WITHDRAWN]: []
};

export function normalizeMotionStatus(value: unknown): MotionStatus {
  const raw = String(value || MotionStatus.PENDING).trim().replace(/\s+/g, "_").toUpperCase();
  if (raw in MotionStatus) return raw as MotionStatus;
  throw new BadRequestException("Unsupported motion status");
}

export function assertBillTransition(from: BillStage, to: BillStage) {
  if (from === to) return;
  if (!BILL_TRANSITIONS[from]?.includes(to)) {
    throw new BadRequestException(`Invalid bill lifecycle transition: ${from} to ${to}`);
  }
}

export function assertMotionTransition(from: MotionStatus, to: MotionStatus) {
  if (from === to) return;
  if (!MOTION_TRANSITIONS[from]?.includes(to)) {
    throw new BadRequestException(`Invalid motion lifecycle transition: ${from} to ${to}`);
  }
}
