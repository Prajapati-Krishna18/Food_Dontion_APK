import { API_BASE_URL, apiRequest } from './api';
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';

// Fetch available donations
export const getDonations = async (token: string) => {
    return await apiRequest('/donations', {
        method: 'GET',
        token,
    });
};

// Fetch donations created by the logged-in donor
export interface MyDonationsResponse {
    success: boolean;
    message: string;
    count: number;
    data: {
        id: string;
        title: string;
        description: string;
        category: string;
        quantity: number;
        unit: string;
        pickupAddress: string;
        preparedAt: string;
        expiryAt: string;
        status: string;
        images: {
            id: string;
            imageUrl: string;
            donationId: string;
        }[];
        requests: {
            id: string;
            message: string | null;
            status: string;
            createdAt: string;
            recipient: {
                id: string;
                fullName: string;
                email: string;
                phone: string | null;
            };
        }[];
    }[];
}

export const getMyDonations = async (
    token: string
): Promise<MyDonationsResponse> => {
    return await apiRequest('/donations/my-donations', {
        method: 'GET',
        token,
    });
};

// Donation form data
export interface CreateDonationData {
    title: string;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    pickupAddress: string;
    preparedAt: string;
    expiryAt: string;
    foodImages: string[];
}

// Create donation with images
export const createDonation = async (
    donation: CreateDonationData,
    token: string
) => {
    const formData = new FormData();

    formData.append('title', donation.title);
    formData.append('description', donation.description);
    formData.append('category', donation.category);
    formData.append('quantity', String(donation.quantity));
    formData.append('unit', donation.unit);
    formData.append('pickupAddress', donation.pickupAddress);
    formData.append('preparedAt', donation.preparedAt);
    formData.append('expiryAt', donation.expiryAt);

    // Attach selected images
    donation.foodImages.forEach((uri) => {
        const imageFile = new File(uri);

        formData.append('images', imageFile);
    });

    // Send request to backend
    const response = await fetch(`${API_BASE_URL}/donations`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || 'Failed to publish donation.'
        );
    }

    return result;
};


// Update a recipient's donation request status
export const updateDonationRequestStatus = async (
    donationId: string,
    requestId: string,
    status: 'ACCEPTED' | 'REJECTED',
    token: string
) => {
    return await apiRequest(
        `/donations/${donationId}/requests/${requestId}/status`,
        {
            method: 'PATCH',
            token,
            body: { status },
        }
    );
};
