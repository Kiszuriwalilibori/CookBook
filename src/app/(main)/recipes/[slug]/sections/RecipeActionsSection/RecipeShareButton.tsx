"use client";

import { useState } from "react";
import ShareIcon from "@mui/icons-material/ShareOutlined";
import { styles } from "./RecipeActionsSection.styles";
import { RecipeShareMenu } from "./RecipeShareMenu";
import { IconButton, Tooltip } from "@mui/material";

interface Props {
    title: string;
}

export function RecipeShareButton({ title }: Props) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const url = typeof window !== "undefined" ? window.location.href : "";

    const handleShareClick = async (event: React.MouseEvent<HTMLElement>) => {
        const anchor = event.currentTarget;

        if (navigator.share) {
            try {
                await navigator.share({
                    title,
                    text: title,
                    url,
                });

                return;
            } catch {
                setAnchorEl(anchor);
            }
        }

        setAnchorEl(anchor);
    };

    return (
        <>
            <Tooltip title="Udostępnij przepis">
                <IconButton onClick={handleShareClick} sx={styles.recipeButton}>
                    <ShareIcon sx={styles.recipeButtonIcon} />
                </IconButton>
            </Tooltip>
            <RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={() => setAnchorEl(null)} />

            {/* <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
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
            </Menu> */}
        </>
    );
}
