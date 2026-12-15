/**
 * Tests for the useFingerprint hook.
 *
 * Covers:
 * - returning an empty string when the fingerprint is unavailable,
 * - initializing the fingerprint after the component mounts,
 * - returning the fingerprint stored in Zustand.
 *
 * The store is mocked to keep these tests focused on the hook's behavior.
 */
/**
 * Tests for the useFingerprint hook.
 *
 * Covers:
 * - initializing the fingerprint after mounting,
 * - returning the generated fingerprint from the store,
 * - using an already initialized fingerprint without generating it again.
 *
 * The fingerprint generation and hashing functions are mocked.
 * The actual Zustand store is used to test the hook-store integration.
 */

import { renderHook } from "@testing-library/react";
import { generateDeviceFingerprint, hashFingerprint } from "@/utils/fingerprint";
import { useFingerprintStore } from "@/stores/useFingerprintsStore";
import { useFingerprint } from "./useFingerprint";

jest.mock("@/utils/fingerprint", () => ({
    generateDeviceFingerprint: jest.fn(),
    hashFingerprint: jest.fn(),
}));

const mockedGenerateFingerprint = jest.mocked(generateDeviceFingerprint);
const mockedHashFingerprint = jest.mocked(hashFingerprint);

describe("useFingerprint", () => {
    beforeEach(() => {
        localStorage.clear();

        useFingerprintStore.setState({
            fingerprint: null,
            initialized: false,
        });

        mockedGenerateFingerprint.mockReset();
        mockedHashFingerprint.mockReset();

        mockedGenerateFingerprint.mockReturnValue("raw-fingerprint");
        mockedHashFingerprint.mockReturnValue("hashed-fingerprint");
    });

    it("initializes the fingerprint after mounting", () => {
        renderHook(() => useFingerprint());

        expect(mockedGenerateFingerprint).toHaveBeenCalledTimes(1);
        expect(mockedHashFingerprint).toHaveBeenCalledWith("raw-fingerprint");
    });

    it("returns the generated fingerprint from the store", () => {
        const { result } = renderHook(() => useFingerprint());

        expect(result.current).toBe("hashed-fingerprint");
    });

    it("does not generate the fingerprint again when already initialized", () => {
        useFingerprintStore.setState({
            fingerprint: "existing-fingerprint",
            initialized: true,
        });

        const { result } = renderHook(() => useFingerprint());

        expect(result.current).toBe("existing-fingerprint");
        expect(mockedGenerateFingerprint).not.toHaveBeenCalled();
        expect(mockedHashFingerprint).not.toHaveBeenCalled();
    });
});
