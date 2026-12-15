/**
 * Tests for the fingerprint Zustand store.
 *
 * Covers:
 * - initial store state,
 * - fingerprint generation and hashing during initialization,
 * - preventing repeated generation after initialization,
 * - persisting the generated fingerprint in localStorage.
 *
 * Fingerprint generation and hashing are mocked so these tests focus
 * on the store's behavior rather than the fingerprinting implementation.
 */

import { act } from "@testing-library/react";
import { generateDeviceFingerprint, hashFingerprint } from "@/utils/fingerprint";
import { useFingerprintStore } from "./useFingerprintsStore";

jest.mock("@/utils/fingerprint", () => ({
    generateDeviceFingerprint: jest.fn(),
    hashFingerprint: jest.fn(),
}));

const mockedGenerateFingerprint = jest.mocked(generateDeviceFingerprint);
const mockedHashFingerprint = jest.mocked(hashFingerprint);

describe("useFingerprintStore", () => {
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

    it("initializes with an empty fingerprint", () => {
        const state = useFingerprintStore.getState();

        expect(state.fingerprint).toBeNull();
        expect(state.initialized).toBe(false);
    });

    it("generates and stores a fingerprint during initialization", () => {
        act(() => {
            useFingerprintStore.getState().init();
        });

        const state = useFingerprintStore.getState();

        expect(mockedGenerateFingerprint).toHaveBeenCalledTimes(1);
        expect(mockedHashFingerprint).toHaveBeenCalledWith("raw-fingerprint");

        expect(state.fingerprint).toBe("hashed-fingerprint");
        expect(state.initialized).toBe(true);
    });

    it("does not generate the fingerprint again when already initialized", () => {
        act(() => {
            useFingerprintStore.getState().init();
            useFingerprintStore.getState().init();
        });

        expect(mockedGenerateFingerprint).toHaveBeenCalledTimes(1);
        expect(mockedHashFingerprint).toHaveBeenCalledTimes(1);

        expect(useFingerprintStore.getState().fingerprint).toBe("hashed-fingerprint");
    });

    it("persists the generated fingerprint in localStorage", () => {
        act(() => {
            useFingerprintStore.getState().init();
        });

        const storedValue = localStorage.getItem("fingerprint_v2");

        expect(storedValue).not.toBeNull();

        const parsedValue = JSON.parse(storedValue!);

        expect(parsedValue.state.fingerprint).toBe("hashed-fingerprint");
        expect(parsedValue.state.initialized).toBe(true);
    });
});
