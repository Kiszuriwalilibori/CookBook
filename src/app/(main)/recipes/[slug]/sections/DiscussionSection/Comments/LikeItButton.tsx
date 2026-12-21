import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import { useEffect, useState } from "react";
import { likeButtonSx, likeButtonWrapperSx, likeIconSx, likesCounterSx } from "./Comment.styles";
import useReducedMotion from "@/hooks/useReducedMotion";

type LikeItButtonProps = {
    alreadyLiked: boolean;
    likesCount: number;
    isLiking: boolean;
    animate: boolean;
    onLike: () => void;
};
const LIKE_COUNTER_ANIMATION_DURATION_MS = 200;
export function LikeItButton({ alreadyLiked, likesCount, isLiking, animate, onLike }: LikeItButtonProps) {
    const [animateCounter, setAnimateCounter] = useState(false);
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        if (animate) {
            setAnimateCounter(true);
            const t = setTimeout(() => setAnimateCounter(false), LIKE_COUNTER_ANIMATION_DURATION_MS);
            return () => clearTimeout(t);
        }
    }, [animate]);

    return (
        <Box sx={likeButtonWrapperSx}>
            <Tooltip title={alreadyLiked ? "Cofnij polubienie" : "Polub komentarz"} arrow>
                <IconButton aria-label={alreadyLiked ? "Cofnij polubienie komentarza" : "Polub komentarz"} size="medium" color="primary" onClick={onLike} disabled={isLiking} sx={likeButtonSx}>
                    <ThumbUpIcon fontSize="medium" sx={likeIconSx(alreadyLiked, prefersReducedMotion ? false : animate)} />
                </IconButton>
            </Tooltip>

            <Typography variant="body2" sx={likesCounterSx(prefersReducedMotion ? false : animateCounter)}>
                {likesCount}
            </Typography>
        </Box>
    );
}

export default LikeItButton;
