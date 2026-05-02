import { BillStage, MotionStatus } from "@prisma/client";
import { assertBillTransition, assertMotionTransition, normalizeMotionStatus } from "./lifecycle";

describe("legislative lifecycle policy", () => {
  it("allows normal bill progression", () => {
    expect(() => assertBillTransition(BillStage.DRAFTING, BillStage.FIRST_READING)).not.toThrow();
    expect(() => assertBillTransition(BillStage.FIRST_READING, BillStage.SECOND_READING)).not.toThrow();
    expect(() => assertBillTransition(BillStage.SECOND_READING, BillStage.COMMITTEE_REVIEW)).not.toThrow();
    expect(() => assertBillTransition(BillStage.COMMITTEE_REVIEW, BillStage.THIRD_READING)).not.toThrow();
    expect(() => assertBillTransition(BillStage.THIRD_READING, BillStage.PASSED)).not.toThrow();
    expect(() => assertBillTransition(BillStage.PASSED, BillStage.ASSENTED)).not.toThrow();
  });

  it("blocks impossible bill jumps", () => {
    expect(() => assertBillTransition(BillStage.DRAFTING, BillStage.ASSENTED)).toThrow();
    expect(() => assertBillTransition(BillStage.ASSENTED, BillStage.FIRST_READING)).toThrow();
  });

  it("allows normal motion progression", () => {
    expect(() => assertMotionTransition(MotionStatus.PENDING, MotionStatus.PROPOSED)).not.toThrow();
    expect(() => assertMotionTransition(MotionStatus.PROPOSED, MotionStatus.DEBATED)).not.toThrow();
    expect(() => assertMotionTransition(MotionStatus.DEBATED, MotionStatus.ADOPTED)).not.toThrow();
    expect(() => assertMotionTransition(MotionStatus.DEBATED, MotionStatus.REJECTED)).not.toThrow();
  });

  it("normalizes legacy motion status labels", () => {
    expect(normalizeMotionStatus("Adopted")).toBe(MotionStatus.ADOPTED);
    expect(() => normalizeMotionStatus("committee report")).toThrow();
  });
});
