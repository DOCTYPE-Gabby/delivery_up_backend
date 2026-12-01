import { v2 as cloudinary } from "cloudinary";

export const upLoadImageToCloud = async (
    image: Buffer,
    folderName: String,
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const options = {
            use_filename: true,
            unique_filename: true,
            overwrite: true,
            folder: `jack_delivery/${folderName}`,
        };

        const uploadImage = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }

                if (!result) {
                    reject(new Error("Couldn't upload"));
                    return;
                }

                resolve(result.secure_url);
            },
        );

        uploadImage.end(image);
    });
};

export const uploadStorePicturesCloudinary = async (
    filesObj: Record<string, Buffer | undefined>,
    folderName: string,
): Promise<Record<string, string>> => {
    const uploadedUrls: Record<string, string> = {};
    const promises: Promise<void>[] = [];

    for (const [key, buffer] of Object.entries(filesObj)) {
        if (buffer) {
            promises.push(
                upLoadImageToCloud(buffer, folderName).then((url) => {
                    uploadedUrls[key] = url;
                }),
            );
        }
    }

    await Promise.all(promises);
    return uploadedUrls;
};
