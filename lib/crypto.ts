import CryptoJS from 'crypto-js';

export const encryptImage = (base64Image: string, secretKey: string): string => {
    return CryptoJS.AES.encrypt(base64Image, secretKey).toString();
};

export const decryptImage = (encryptedImage: string, secretKey: string): string => {
    const bytes = CryptoJS.AES.decrypt(encryptedImage, secretKey);
    return bytes.toString(CryptoJS.enc.Utf8);
};
