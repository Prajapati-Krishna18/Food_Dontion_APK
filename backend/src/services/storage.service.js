
import supabase from "../config/supabase.js";
import { randomUUID } from "crypto";
import path from "path";

const uploadDonationImages = async (files) => {
    if (!files || files.length === 0) {
        return [];
    }

    const uploadedImages = [];

    for (const file of files) {
        // Generate a unique file name
        const extension = path.extname(file.originalname).toLowerCase();
        const fileName = `${randomUUID()}${extension}`;

        // Upload image to Supabase Storage
        const { data, error } = await supabase.storage
            .from("donation-images")
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false,
            });

        if (error) {
            console.error("Supabase Storage Error Details:", error);

            throw new Error(`Image upload failed: ${error.message}`);
        }

        // Generate public image URL
        const { data: publicUrlData } = supabase.storage
            .from("donation-images")
            .getPublicUrl(data.path);

        uploadedImages.push({
            imageUrl: publicUrlData.publicUrl,
        });
    }

    return uploadedImages;
};


const deleteDonationImage = async (imageUrl) => {
    try {
        const url = new URL(imageUrl);

        const pathPrefix = "/storage/v1/object/public/donation-images/";

        if (!url.pathname.startsWith(pathPrefix)) {
            throw new Error("Invalid donation image URL");
        }

        const filePath = decodeURIComponent(
            url.pathname.slice(pathPrefix.length)
        );

        const { error } = await supabase.storage
            .from("donation-images")
            .remove([filePath]);

        if (error) {
            throw new Error(`Image deletion failed: ${error.message}`);
        }

        return true;
    } catch (error) {
        throw error;
    }
};


export {
    uploadDonationImages,
    deleteDonationImage
};