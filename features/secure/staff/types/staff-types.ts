export type StaffRole = "Admin" | "Practitioner" | "Frontdesk";

export interface StaffMember {
    id: number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    roles: StaffRole[];
    phone: string | null;
    is_active: boolean;
    created_at: string;
}

export interface StaffPagination {
    totalrecords: number;
    totalpages: number;
    currentpage: number;
    nextpage: number;
    prevpage: number;
    limit: number;
}

export interface StaffResponse {
    data: StaffMember[];
    pagination: StaffPagination;
}

export interface StaffPayload {
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    roles: StaffRole[];
    phone: string;
    password: string;
    confirm_Password: string
}

// export interface UpdateStaffPayload {
//     first_name?: string;
//     middle_name?: string | null;
//     last_name?: string;
//     email?: string;
//     roles?: StaffRole[];
//     phone?: string;
//     is_active?: boolean;
//     password?: string;
// }

export type StaffActiveStatus = "active" | "inactive" | "all";

export type UpdateStaffPayload = Partial<Omit<StaffPayload, "confirm_Password">> & {
    is_active?: boolean;
};



export interface StaffQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    is_active?: "true" | "false" | "all";
}