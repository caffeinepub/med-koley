import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface Order {
    id: bigint;
    status: Variant_new_shipped_cancelled_completed_confirmed;
    deliveryAddress: string;
    contactInfo: string;
    customer: string;
    totalAmount: bigint;
    customerId: Principal;
    items: Array<CartItem>;
}
export interface UserProfile {
    name: string;
    email: string;
    phone: string;
}
export interface Product {
    id: bigint;
    inStock: boolean;
    name: string;
    description: string;
    discount?: bigint;
    category: Variant_equipment_medicine;
    price: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_equipment_medicine {
    equipment = "equipment",
    medicine = "medicine"
}
export enum Variant_new_shipped_cancelled_completed_confirmed {
    new_ = "new",
    shipped = "shipped",
    cancelled = "cancelled",
    completed = "completed",
    confirmed = "confirmed"
}
export interface backendInterface {
    addProduct(name: string, category: Variant_equipment_medicine, description: string, price: bigint, discount: bigint | null, stock: boolean): Promise<bigint>;
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getMyOrders(): Promise<Array<Order>>;
    getOffers(): Promise<Array<Product>>;
    getOrder(orderId: bigint): Promise<Order>;
    getProduct(productId: bigint): Promise<Product>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(customer: string, contactInfo: string, deliveryAddress: string): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(orderId: bigint, status: Variant_new_shipped_cancelled_completed_confirmed): Promise<void>;
    updateProductStock(productId: bigint, inStock: boolean): Promise<void>;
}
