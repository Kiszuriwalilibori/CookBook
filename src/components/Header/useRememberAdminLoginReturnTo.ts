"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ADMIN_LOGIN_PATH = "/kiszuriwalilibori-admin-jestem";
const ADMIN_LOGIN_RETURN_TO_KEY = "adminLoginReturnTo";

export const useRememberAdminLoginReturnTo = () => {
    const pathname = usePathname();

    useEffect(() => {
        if (pathname !== ADMIN_LOGIN_PATH) {
            sessionStorage.setItem(ADMIN_LOGIN_RETURN_TO_KEY, pathname);
        }
    }, [pathname]);
};
