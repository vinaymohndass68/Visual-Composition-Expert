
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export const base64ToPart = (base64: string) => {
    const match = base64.match(/^data:(image\/[a-zA-Z+]+);base64,(.*)$/);
    if (!match) {
        throw new Error('Invalid base64 string for image');
    }
    const mimeType = match[1];
    const data = match[2];
    return {
        inlineData: {
            mimeType,
            data,
        },
    };
};
