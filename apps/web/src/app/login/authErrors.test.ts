import { describe, expect, it } from "vitest";
import { readSendError, readVerifyError } from "./authErrors";

describe("TEAM-03 · readSendError", () => {
  it("waits one second more than Supabase says, because it rounds down", () => {
    const error = {
      code: "over_email_send_rate_limit",
      status: 429,
      message: "For security purposes, you can only request this after 37 seconds.",
    };
    expect(readSendError(error)).toEqual({ status: "wait", secondsLeft: 38 });
  });

  it("tells apart too many emails, an invalid email and a failure", () => {
    expect(readSendError({ code: "over_email_send_rate_limit", status: 429, message: "email rate limit exceeded" }))
      .toEqual({ status: "too-many" });
    expect(readSendError({ code: "email_address_invalid", status: 400, message: "" })).toEqual({ status: "invalid" });
    expect(readSendError({ status: 0, message: "fetch failed" })).toEqual({ status: "failed" });
  });
});

describe("TEAM-02 · readVerifyError", () => {
  it("rejects a wrong or expired code", () => {
    expect(readVerifyError({ code: "otp_expired", status: 403, message: "" })).toBe("rejected");
  });

  it("does not blame the code when something else fails", () => {
    expect(readVerifyError({ code: "over_request_rate_limit", status: 429, message: "" })).toBe("too-many");
    expect(readVerifyError({ status: 0, message: "fetch failed" })).toBe("failed");
  });
});
