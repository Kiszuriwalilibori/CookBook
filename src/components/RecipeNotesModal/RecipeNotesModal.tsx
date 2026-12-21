"use client";

import { Modal, Fade, Backdrop, Box, TextField, Button, Stack, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useState, useEffect } from "react";
import useEscapeKey from "@/hooks/useEscapeKey";
import { useRouter } from "next/navigation";
import { recipeNotesModalStyles, modalStyles, visuallyHidden } from "./RecipeNotesModal.styles";
import { MAX_PRIVATE_NOTE_LENGTH } from "@/setup";
import { useApiResponseErrorHandler } from "@/hooks";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { deleteRecipeNote, saveRecipeNote } from "./RecipeNotesModal.api";
import { useRecipeNotesModalFocus } from "./useRecipeNotesModalFocus";

interface Props {
    open: boolean;
    onClose: () => void;
    initialRecipeNotes?: string;
    recipeId: string;
}
const FADE_TRANSITION_DURATION_MS = 600;
export const NOTES_SAVE_STATUS_ID = "notes-save-status";

export const RecipeNotesModal = ({ open, onClose, initialRecipeNotes = "", recipeId }: Props) => {
    const [recipeNotes, setRecipeNotes] = useState(initialRecipeNotes);
    const [saving, setSaving] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const { inputRef: textFieldRef, focusInput } = useRecipeNotesModalFocus();
    const router = useRouter();
    const prefersReducedMotion = useReducedMotion();
    const handleApiResponseError = useApiResponseErrorHandler();
    const handleClose = () => {
        setDeleteDialogOpen(false);
        onClose();
    };
    useEscapeKey(open, handleClose);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = e.target.value.slice(0, MAX_PRIVATE_NOTE_LENGTH);
        setRecipeNotes(value);
    };
    useEffect(() => {
        if (!open) return;

        setRecipeNotes(initialRecipeNotes);
    }, [open, initialRecipeNotes]);

    const handleSave = async () => {
        if (!recipeId) return;

        const sanitizedRecipeNotes = recipeNotes.trim();

        if (!sanitizedRecipeNotes) {
            alert("Notatka nie może być pusta!");
            return;
        }

        setSaving(true);

        try {
            await saveRecipeNote(recipeId, sanitizedRecipeNotes);
            router.refresh();
            handleClose();
        } catch (err) {
            handleApiResponseError(err, {
                EMPTY_NOTES: {
                    type: "warning",
                },

                RECIPE_NOT_FOUND: {
                    type: "warning",
                },

                MISSING_RECIPE_ID: {
                    type: "warning",
                },

                MISSING_USER: {
                    type: "warning",
                },
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!recipeNotes?.trim()) return;

        setSaving(true);

        try {
            await deleteRecipeNote(recipeId);
            router.refresh();
            handleClose();
        } catch (err) {
            handleApiResponseError(err, {
                NOTE_NOT_FOUND: {
                    type: "warning",
                },

                MISSING_RECIPE_ID: {
                    type: "warning",
                },

                MISSING_USER: {
                    type: "warning",
                },
            });
        } finally {
            setSaving(false);
        }
    };
    const openDeleteDialog = () => {
        setDeleteDialogOpen(true);
    };

    return (
        <Box>
            <Modal
                open={open}
                onClose={handleClose}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                disableAutoFocus
                disableEnforceFocus
                slotProps={{
                    backdrop: {
                        timeout: prefersReducedMotion ? 0 : FADE_TRANSITION_DURATION_MS,
                    },
                }}
            >
                <Fade onEntered={focusInput} in={open} timeout={prefersReducedMotion ? 0 : FADE_TRANSITION_DURATION_MS}>
                    <Box sx={modalStyles} role="dialog" aria-modal="true" aria-labelledby="notes-modal-title" tabIndex={-1}>
                        <Box id="notes-modal-title" sx={visuallyHidden}>
                            Notatki do przepisu
                        </Box>

                        <Stack spacing={2}>
                            <TextField id=" TextField" label="Twoje notatki" multiline minRows={6} fullWidth value={recipeNotes} onChange={handleChange} inputRef={textFieldRef} />
                            <Box sx={recipeNotesModalStyles.counterText}>
                                {recipeNotes.length} /{MAX_PRIVATE_NOTE_LENGTH} znaków (pozostało {MAX_PRIVATE_NOTE_LENGTH - recipeNotes.length})
                            </Box>
                            <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
                                <Button variant="contained" color="secondary" onClick={onClose} disabled={saving}>
                                    Anuluj
                                </Button>
                                <Box id={NOTES_SAVE_STATUS_ID} aria-live="polite" sx={visuallyHidden}>
                                    {saving ? "Notatka jest zapisywana" : "Możesz zapisać notatkę"}
                                </Box>

                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={openDeleteDialog}
                                    disabled={saving || !recipeNotes?.trim()} // opcjonalnie blokuj jeśli brak treści
                                >
                                    Usuń
                                </Button>
                                <Button variant="contained" onClick={handleSave} disabled={saving} aria-describedby={NOTES_SAVE_STATUS_ID} color="primary">
                                    {saving ? <CircularProgress size={20} color="inherit" /> : "Zapisz"}
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </Fade>
            </Modal>
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Usuń notatkę</DialogTitle>

                <DialogContent>
                    <DialogContentText>Czy na pewno chcesz usunąć tę notatkę?</DialogContentText>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)} disabled={saving} color="secondary">
                        Anuluj
                    </Button>

                    <Button color="primary" variant="contained" onClick={handleDelete} disabled={saving}>
                        Usuń
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default RecipeNotesModal;
