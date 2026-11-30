import { describe, expect, it } from "vitest";

import { getSupabasePublicConfig } from "./config";

describe("getSupabasePublicConfig", () => {
  it("returns the public URL and anon key from the environment", () => {
    expect(
      getSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "public-anon-key",
      }),
    ).toEqual({
      url: "https://example.supabase.co",
      anonKey: "public-anon-key",
    });
  });

  it("fails with a clear message when configuration is missing", () => {
    expect(() => getSupabasePublicConfig({})).toThrow(
      "Missing Supabase configuration",
    );
  });
});
