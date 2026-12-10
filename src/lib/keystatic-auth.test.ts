import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateKeystaticAuth } from "./keystatic-auth.ts";

function basicHeader(user: string, pass: string): string {
  return `Basic ${Buffer.from(`${user}:${pass}`, "utf8").toString("base64")}`;
}

const configured = {
  expectedUser: "admin",
  expectedPass: "secret-pass",
  isDevelopment: false,
} as const;

describe("evaluateKeystaticAuth", () => {
  it("allows local development when both credentials are unset", () => {
    assert.deepEqual(
      evaluateKeystaticAuth({
        authorizationHeader: null,
        expectedUser: undefined,
        expectedPass: undefined,
        isDevelopment: true,
      }),
      { status: "allow" },
    );
  });

  it("fails closed in development when only one credential is set", () => {
    assert.deepEqual(
      evaluateKeystaticAuth({
        authorizationHeader: null,
        expectedUser: "admin",
        expectedPass: "",
        isDevelopment: true,
      }),
      { status: "unconfigured" },
    );
  });

  it("fails closed in production when credentials are unset", () => {
    assert.deepEqual(
      evaluateKeystaticAuth({
        authorizationHeader: null,
        expectedUser: undefined,
        expectedPass: undefined,
        isDevelopment: false,
      }),
      { status: "unconfigured" },
    );
  });

  it("rejects missing, non-Basic, or malformed Authorization headers", () => {
    for (const header of [null, "", "Bearer token", "Basic", "Basic ", "Basic not-colon"]) {
      assert.deepEqual(
        evaluateKeystaticAuth({ ...configured, authorizationHeader: header }),
        { status: "unauthorized" },
        `header ${JSON.stringify(header)} should be unauthorized`,
      );
    }
  });

  it("rejects a wrong password, including one of a different length", () => {
    for (const pass of ["short", "a-much-longer-secret-password", "secret-pasZ"]) {
      assert.deepEqual(
        evaluateKeystaticAuth({
          ...configured,
          authorizationHeader: basicHeader("admin", pass),
        }),
        { status: "unauthorized" },
      );
    }
  });

  it("rejects a wrong user even when the password matches", () => {
    assert.deepEqual(
      evaluateKeystaticAuth({
        ...configured,
        authorizationHeader: basicHeader("root", "secret-pass"),
      }),
      { status: "unauthorized" },
    );
  });

  it("allows matching credentials, a case-insensitive scheme, and colons in the password", () => {
    assert.deepEqual(
      evaluateKeystaticAuth({
        authorizationHeader: basicHeader("admin", "part1:part2"),
        expectedUser: "  admin  ",
        expectedPass: "part1:part2",
        isDevelopment: false,
      }),
      { status: "allow" },
    );
    assert.deepEqual(
      evaluateKeystaticAuth({
        ...configured,
        authorizationHeader: basicHeader("admin", "secret-pass").replace("Basic", "basic"),
      }),
      { status: "allow" },
    );
  });
});
