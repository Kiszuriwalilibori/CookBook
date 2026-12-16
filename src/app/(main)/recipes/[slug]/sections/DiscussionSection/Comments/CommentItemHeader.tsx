// CommentItemHeader.tsx

"use client";

import { Box, Typography, Avatar, Chip } from "@mui/material";

import { authorAvatarSx, authorChipSx, commentDateSx, commentHeaderSx } from "./Comment.styles";
import { Dot } from "./Dot";

type CommentItemHeaderProps = {
    author: string;
    createdAt: string;
    isAdminComment: boolean;
    relativeTime: string;
    absoluteDate: string;
    isOwnComment: boolean;
};

export default function CommentItemHeader({ author, createdAt, isAdminComment: isAdminComment, isOwnComment, relativeTime, absoluteDate }: CommentItemHeaderProps) {
    return (
        <Box data-testid="comment-item-header" sx={commentHeaderSx}>
            {isAdminComment && <Avatar data-testid="comment-admin-avatar" src="/images/author.jpg" alt="Piotr" sx={authorAvatarSx} />}

            {/* <Typography variant="body1">
                <strong>{author}</strong>
            </Typography> */}
            <Typography
                data-testid="comment-item-author"
                variant="body1"
                sx={{
                    color: isOwnComment ? "success.main" : "text.primary",
                    fontWeight: isOwnComment ? 700 : 500,
                }}
            >
                {author}
            </Typography>
            {isAdminComment && <Chip data-testid="comment-admin-chip" label="Autor" size="small" color="primary" sx={authorChipSx} />}

            <Typography data-testid="comment-item-date" variant="caption" sx={commentDateSx} dateTime={createdAt} component="time">
                <Dot />

                {relativeTime}
                <Dot />
                {absoluteDate}
            </Typography>
        </Box>
    );
}
