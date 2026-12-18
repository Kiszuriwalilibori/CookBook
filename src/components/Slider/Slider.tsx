"use client";

import React, { useEffect } from "react";
import { Box } from "@mui/material";
import useMessage from "@/hooks/useMessage";
import { DEFAULT_AUTOPLAY_INTERVAL_MS, DEFAULT_CAROUSEL_RECIPE_COUNT } from "../Carousel/carousel.constants";
import Carousel from "../Carousel/Carousel";
import { styles } from "./slider.styles";

type Slide = {
    _id: string;
    slug?: string | null;
    imageUrl?: string | null;
    title?: string | null;
};

interface SliderProps {
    initialSlides?: Slide[] | null;
    error?: string | null;
}

const Slider: React.FC<SliderProps> = ({ initialSlides = null, error }) => {
    const showMessage = useMessage();
    useEffect(() => {
        if (error) {
            showMessage.error(error);
        }
    }, [error, showMessage]);
    return (
        <Box id="Slider" sx={styles.root}>
            <Carousel initialSlides={initialSlides} count={DEFAULT_CAROUSEL_RECIPE_COUNT} intervalMs={DEFAULT_AUTOPLAY_INTERVAL_MS} />
        </Box>
    );
};

export default Slider;
