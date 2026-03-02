import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DriverProfile {
    vehicleType: RideType;
    vehicleNumber: string;
    name: string;
    rating: number;
}
export type Time = bigint;
export interface Booking {
    status: BookingStatus;
    bookingId: bigint;
    user: Principal;
    dropLocation: string;
    timestamp: Time;
    estimatedFare: number;
    rideType: RideType;
    driver?: DriverProfile;
    pickupLocation: string;
}
export interface UserProfile {
    name: string;
    rideCount: bigint;
    walletBalance: number;
}
export enum BookingStatus {
    cancelled = "cancelled",
    driverAssigned = "driverAssigned",
    arrived = "arrived",
    completed = "completed",
    onTheWay = "onTheWay",
    searching = "searching"
}
export enum RideType {
    cab = "cab",
    auto = "auto",
    bike = "bike"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(bookingId: bigint): Promise<void>;
    createBooking(pickupLocation: string, dropLocation: string, rideType: RideType): Promise<bigint>;
    createUserProfile(name: string): Promise<void>;
    estimateFare(rideType: RideType, _pickupLocation: string, _dropLocation: string): Promise<number>;
    getBooking(bookingId: bigint): Promise<Booking>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getRideHistory(): Promise<Array<Booking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
