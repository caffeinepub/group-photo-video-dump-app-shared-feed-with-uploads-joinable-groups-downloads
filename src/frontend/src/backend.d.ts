import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type MediaId = string;
export interface Metadata {
    id: string;
    fileName: string;
    mediaType: MediaType;
    uploader: Principal;
    uploadTime: Time;
}
export type GroupId = string;
export type Time = bigint;
export interface Media {
    id: MediaId;
    blob: ExternalBlob;
    fileName: string;
    groupId: GroupId;
    mediaType: MediaType;
    uploader: Principal;
    uploadTime: Time;
}
export interface UserProfile {
    name: string;
}
export enum MediaType {
    video = "video",
    photo = "photo"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createGroup(groupName: string): Promise<GroupId>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getGroup(_groupId: GroupId): Promise<{
        id: GroupId;
        creator: Principal;
        joinCode: string;
        name: string;
        createdTime: Time;
    }>;
    getGroupMedia(groupId: GroupId): Promise<Array<Media>>;
    getMediaBlob(groupId: GroupId, mediaId: MediaId): Promise<[string, Uint8Array]>;
    getMediaById(_groupId: GroupId, mediaId: MediaId): Promise<Media>;
    getMediaMetadata(groupId: GroupId): Promise<Array<Metadata>>;
    getUserGroups(): Promise<Array<{
        id: GroupId;
        creator: Principal;
        joinCode: string;
        name: string;
        createdTime: Time;
    }>>;
    getUserMedia(): Promise<Array<Media>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    joinGroup(_groupId: GroupId, joinCode: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadMedia(groupId: GroupId, fileName: string, blob: ExternalBlob, mediaType: MediaType): Promise<MediaId>;
}
