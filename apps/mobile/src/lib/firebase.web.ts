// Offline web adapter: deliberately no Firebase imports or network requests.
import { DateTime } from "luxon";
import { postingWindow } from "../utils/time";
import type { Wish, WishMedia } from "./feed";
export type UploadedPhoto = { storagePath: string; w?: number; h?: number };
export type PostingProfile = { timezone: string; nextTimezoneChangeMillis: number; postTimezoneLockUntilMillis: number | null };
export type IdentityStatus = { uid: string; isAnonymous: boolean; email: string | null; hasWishes: boolean };
export type ModerationReport = { id: string; postId: string; reason: string; details: string; caption: string; createdAtMillis: number; postStatus: "active" | "hidden" | "missing"; hasImage: boolean; needsImageRepair: boolean };
type Entry = Wish & { visibility: "private" | "shared"; status: "active" };
const user = { uid: "offline-demo", isAnonymous: true, email: null };
let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
let offset = 0;
let own: Entry[] = [];
let photos = new Map<string,string>();
let samples: Wish[] = [];
const now = () => Date.now() + offset;
function seed() {
  samples = ["I wish for the courage to start something new.", "More time with the people I love.", "A little peace and a fresh start."].map((caption,i)=>({id:"sample-"+i,caption,createdAtMillis:DateTime.fromMillis(now()).startOf("day").plus({hours:11,minutes:11,seconds:i*20}).toMillis(),media:{type:"none"},reactions:{sparkle:12-i*3,viewerReacted:false}}));
}
seed();
export function simulateWindow() {
  const target = DateTime.now().setZone(timezone).set({hour:11,minute:11,second:0,millisecond:0}).toMillis();
  offset = target - Date.now();
  seed();
}
export const ensureAuth = async () => user;
export const getServerTime = async () => now();
export const getPostingProfile = async (): Promise<PostingProfile> => ({timezone,nextTimezoneChangeMillis:0,postTimezoneLockUntilMillis:null});
export const initializePostingProfile = async (_deviceTimezone:string) => getPostingProfile();
export async function updatePostingTimezone(value:string) {
  if (!DateTime.now().setZone(value).isValid) throw new Error("Invalid timezone");
  timezone=value; return getPostingProfile();
}
export async function canPost() {
  const open=postingWindow(DateTime.fromMillis(now()).setZone(timezone)).open;
  return {data:{allowed:open&&!own.length,reason:own.length?"already-posted":open?null:"outside-window"}};
}
export async function submitPost(payload:{caption:string;visibility:"private"|"shared";media:WishMedia}) {
  const {data}=await canPost();
  if(!data.allowed) throw Object.assign(new Error("Posting is not allowed"),{code:own.length?"already-exists":"failed-precondition"});
  if(!payload.caption.trim()||payload.caption.trim().length>280) throw new Error("Invalid caption");
  own.unshift({id:"demo-"+now(),caption:payload.caption,visibility:payload.visibility,media:payload.media,createdAtMillis:now(),status:"active",reactions:{sparkle:0,viewerReacted:false}});
  return {data:{ok:true}};
}
export async function getDailyWishes(_payload:unknown) {return {data:{wishes:[...own.filter(w=>w.visibility==="shared"),...samples],cursor:null,hasMore:false}};}
export async function getMyWishes(_payload:unknown) {return {data:{wishes:own.slice(),cursor:null,hasMore:false}};}
export async function toggleSparkleReaction(postId:string) {
  const w=[...own,...samples].find(w=>w.id===postId && (!("visibility" in w)||w.visibility==="shared"));
  if(!w) throw new Error("Wish not found");
  w.reactions.viewerReacted=!w.reactions.viewerReacted;
  w.reactions.sparkle+=w.reactions.viewerReacted?1:-1;
  return {data:{postId,reacted:w.reactions.viewerReacted,count:w.reactions.sparkle}};
}
export async function uploadPhoto(uri:string):Promise<UploadedPhoto> {
  if(!uri.startsWith("data:image/")&&!uri.startsWith("blob:")) throw new Error("Only local browser images are supported");
  const storagePath="photo-"+Date.now(); photos.set(storagePath,uri); return {storagePath};
}
export async function deleteUploadedPhoto(path:string){photos.delete(path);}
export async function getPrivatePhotoDataUrl(path:string){const uri=photos.get(path);if(!uri)throw new Error("Photo unavailable");return uri;}
export async function getSharedPhotoDataUrl(id:string){const w=own.find(w=>w.id===id&&w.visibility==="shared");return getPrivatePhotoDataUrl(w?.media.storagePath||"");}
export async function getIdentityStatus():Promise<IdentityStatus>{return {...user,hasWishes:own.length>0};}
const unavailable=async (..._args:unknown[]):Promise<never>=>{throw new Error("Unavailable in offline demo");};
export const saveAnonymousWishes=unavailable,signInExistingAccount=unavailable,sendAccountRecovery=unavailable,signOutToAnonymous=unavailable,reportWish=unavailable,getModerationReports=unavailable,decideModerationReport=unavailable;
export const isModerator=async()=>false;

export function subscribeToIdentity(callback: (value: typeof user | null) => void) { callback(user); return () => {}; }
export const simulateDemoWindow = simulateWindow;
