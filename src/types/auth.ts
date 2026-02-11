
import { User } from './user';

export { User };

export interface LoginRequest {
    phone_number: string;
    password?: string;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export interface UpdateProfileInput {
    name: string;
    email: string;
}

export interface UploadAvatarInput {
    formData: FormData;
}
