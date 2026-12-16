"use client";

import FacebookIcon from "@mui/icons-material/Facebook";
import XIcon from "@mui/icons-material/X";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import { Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";

import { useSnackbar } from "notistack";

interface RecipeShareMenuProps {
    anchorEl: HTMLElement | null;
    url: string;
    title: string;
    onClose: () => void;
}

export function RecipeShareMenu({ anchorEl, url, title, onClose }: RecipeShareMenuProps) {
    const { enqueueSnackbar } = useSnackbar();

    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const openWindow = (shareUrl: string) => {
        window.open(shareUrl, "_blank", "noopener,noreferrer,width=700,height=700");
        onClose();
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(url);

        enqueueSnackbar("Link skopiowany do schowka", {
            variant: "success",
        });

        onClose();
    };

    return (
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={onClose}>
            <MenuItem onClick={() => openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}>
                <ListItemIcon>
                    <FacebookIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Facebook</ListItemText>
            </MenuItem>

            <MenuItem onClick={() => openWindow(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`)}>
                <ListItemIcon>
                    <XIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>X (Twitter)</ListItemText>
            </MenuItem>

            <MenuItem onClick={() => openWindow(`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`)}>
                <ListItemIcon>
                    <WhatsAppIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>WhatsApp</ListItemText>
            </MenuItem>

            <MenuItem onClick={() => openWindow(`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`)}>
                <ListItemIcon>
                    <TelegramIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Telegram</ListItemText>
            </MenuItem>

            <MenuItem onClick={handleCopy}>
                <ListItemIcon>
                    <ContentCopyIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Kopiuj link</ListItemText>
            </MenuItem>
        </Menu>
    );
}
