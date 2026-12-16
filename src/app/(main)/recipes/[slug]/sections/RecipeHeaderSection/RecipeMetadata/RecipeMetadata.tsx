// app/recipes/[slug]/parts/RecipeMetadata/RecipeMetadata.tsx
import { Box } from "@mui/material";

import RecipeMetadataItem from "./RecipeMetadataItem";
import { recipeMetadataConfig } from "./RecipeMetadata.config";
import { hasValue } from "./RecipeMetadata.utils";
import { RecipeMetadataFlat } from "./RecipeMetadata.types";
import { styles } from "../RecipeHeaderSection.styles";

interface RecipeMetadataProps {
    metadata: RecipeMetadataFlat;
}

export function RecipeMetadata({ metadata }: RecipeMetadataProps) {
    return (
        <Box id="RecipeMetadata" sx={styles.metadata}>
            {recipeMetadataConfig.map(({ key, icon, label, render: format }) => {
                if (!hasValue(metadata, key)) {
                    return null;
                }

                const rawValue = metadata[key];
                const value = format ? format(rawValue as never, metadata as RecipeMetadataFlat) : rawValue;
                return <RecipeMetadataItem key={key} icon={icon} label={label} value={value} />;
            })}
        </Box>
    );
}

export default RecipeMetadata;
