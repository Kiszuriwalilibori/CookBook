/**
 * Tests for fingerprint generation and hashing utilities.
 *
 * Covers:
 * - generating a device fingerprint in a browser environment,
 * - returning a SHA-256 hash,
 * - producing a stable fingerprint for the same browser environment,
 * - handling unavailable Canvas and WebGL APIs,
 * - hashing identical input strings consistently.
 *
 * Browser APIs are mocked where necessary to keep tests independent
 * of the actual browser implementation.
 */

import { generateDeviceFingerprint, hashFingerprint } from "./fingerprint";

describe("fingerprint utilities", () => {
    describe("generateDeviceFingerprint", () => {
        beforeEach(() => {
            jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        });

        afterEach(() => {
            jest.restoreAllMocks();
        });

        it("generates a SHA-256 fingerprint", () => {
            const fingerprint = generateDeviceFingerprint();

            expect(fingerprint).toMatch(/^[a-f0-9]{64}$/);
        });

        it("generates the same fingerprint for the same browser environment", () => {
            const firstFingerprint = generateDeviceFingerprint();
            const secondFingerprint = generateDeviceFingerprint();

            expect(secondFingerprint).toBe(firstFingerprint);
        });

        it("generates a fingerprint when Canvas and WebGL are unavailable", () => {
            const fingerprint = generateDeviceFingerprint();

            expect(fingerprint).toMatch(/^[a-f0-9]{64}$/);
        });
    });

    describe("hashFingerprint", () => {
        it("returns a SHA-256 hash", () => {
            const hash = hashFingerprint("test-fingerprint");

            expect(hash).toMatch(/^[a-f0-9]{64}$/);
        });

        it("returns the same hash for identical input", () => {
            const firstHash = hashFingerprint("test-fingerprint");
            const secondHash = hashFingerprint("test-fingerprint");

            expect(secondHash).toBe(firstHash);
        });

        it("returns different hashes for different inputs", () => {
            const firstHash = hashFingerprint("fingerprint-one");
            const secondHash = hashFingerprint("fingerprint-two");

            expect(firstHash).not.toBe(secondHash);
        });
    });
});
